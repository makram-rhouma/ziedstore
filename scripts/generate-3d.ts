/**
 * Photo principale d'un produit → modèle 3D .glb (outil image→3D local), envoyé dans le bucket media
 * et enregistré dans products.model_3d_url.
 *
 *   npm run 3d -- --produit hoodie-signature-zied [--forcer]
 *
 * Outils pris en charge (dossier du dépôt cloné, avec son environnement Python actif) :
 *   TRIPOSR_DIR=C:\...\TripoSR          → python run.py <image> --output-dir <dossier> --model-save-format glb
 *   SF3D_DIR=C:\...\stable-fast-3d      → python run.py <image> --output-dir <dossier>
 * Sans outil détecté, ou avec moins de 6 Go de VRAM (sauf --forcer), le script s'arrête proprement :
 * la fiche produit utilise alors la vue 360° ou les photos.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values: o } = parseArgs({ options: { produit: { type: "string" }, forcer: { type: "boolean", default: false } } });
const quitter = (msg: string) => {
  console.log(`ℹ ${msg}`);
  process.exit(0);
};

function vramGo(): number {
  try {
    return Number(execFileSync("nvidia-smi", ["--query-gpu=memory.total", "--format=csv,noheader,nounits"], { encoding: "utf8" }).split("\n")[0]) / 1024;
  } catch {
    return 0;
  }
}

async function main() {
  process.loadEnvFile(".env.local");
  const outils = [
    { nom: "TripoSR", dir: process.env.TRIPOSR_DIR, args: (img: string, out: string) => ["run.py", img, "--output-dir", out, "--model-save-format", "glb"] },
    { nom: "Stable Fast 3D", dir: process.env.SF3D_DIR, args: (img: string, out: string) => ["run.py", img, "--output-dir", out] },
  ].filter((t) => t.dir && existsSync(join(t.dir, "run.py")));
  if (!outils.length) quitter("Aucun outil image→3D détecté (TRIPOSR_DIR ou SF3D_DIR dans .env.local). Rien à faire : la vue 360° prend le relais.");
  const vram = vramGo();
  if (vram < 6 && !o.forcer) quitter(`GPU avec ${vram.toFixed(1)} Go de VRAM : trop peu pour ${outils[0].nom} (6 Go conseillés). Relancez avec --forcer pour essayer quand même.`);
  if (!o.produit) quitter("Précisez --produit <slug>.");

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  if (!process.env.SUPABASE_SECRET_KEY) {
    const [email, password] = readFileSync(".admin-test.local", "utf8").trim().split(/\r?\n/);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(`Connexion admin impossible : ${error.message}`);
  }
  const { data: p } = await supabase.from("products").select("id, slug, images:product_images(url, position)").eq("slug", o.produit).single();
  if (!p) throw new Error(`Produit introuvable : ${o.produit}`);
  const source = [...p.images].sort((a, b) => a.position - b.position)[0]?.url;
  if (!source || source.endsWith(".svg")) quitter("Le produit n'a pas encore de vraie photo (seulement une illustration SVG).");

  const tmp = mkdtempSync(join(tmpdir(), "zs-3d-"));
  try {
    const image = join(tmp, "source.png");
    const sharp = (await import("sharp")).default;
    await sharp(Buffer.from(await (await fetch(source!)).arrayBuffer())).png().toFile(image);
    const outil = outils[0];
    console.log(`→ ${outil.nom} sur ${o.produit}…`);
    execFileSync("python", outil.args(image, tmp), { cwd: outil.dir, stdio: "inherit" });
    const glb = readdirSync(tmp, { recursive: true }).map(String).find((f) => f.endsWith(".glb"));
    if (!glb) throw new Error("Aucun .glb produit par l'outil.");
    const chemin = `3d/${p.id}/${p.slug}.glb`;
    const { error } = await supabase.storage.from("media").upload(chemin, readFileSync(join(tmp, glb)), { contentType: "model/gltf-binary", upsert: true });
    if (error) throw new Error(error.message);
    const url = supabase.storage.from("media").getPublicUrl(chemin).data.publicUrl;
    await supabase.from("products").update({ model_3d_url: url }).eq("id", p.id);
    console.log(`✔ Modèle 3D en ligne : ${url}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(`✖ ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
