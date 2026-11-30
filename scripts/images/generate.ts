/**
 * Génère les visuels du site avec ComfyUI (API locale), les convertit en WebP dans generated/,
 * et peut les envoyer dans Supabase Storage.
 *
 *   npm run images                       # tout générer (ComfyUI sur http://127.0.0.1:8188)
 *   npm run images -- --seulement hero-homme,cat-homme
 *   npm run images -- --upload           # + envoi dans les buckets (SUPABASE_SECRET_KEY dans .env.local)
 *   Options : --url http://127.0.0.1:8188  --checkpoint nom.safetensors  --etapes 28  --cfg 6.5  --natif  --forcer
 *
 * 4 Go de VRAM : par défaut on génère à ~768 px (SD 1.5) ou ~1024 px (SDXL) puis on agrandit avec sharp.
 * --natif génère directement à la taille demandée (demande beaucoup plus de mémoire).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

type Entree = { nom: string; positif: string; negatif: string; largeur: number; hauteur: number; seed: number; bucket: "media" | "products"; dossier: string };

const { values: o } = parseArgs({
  options: {
    url: { type: "string", default: process.env.COMFY_URL ?? "http://127.0.0.1:8188" },
    checkpoint: { type: "string" },
    seulement: { type: "string" },
    etapes: { type: "string", default: "28" },
    cfg: { type: "string", default: "6.5" },
    natif: { type: "boolean", default: false },
    upload: { type: "boolean", default: false },
    forcer: { type: "boolean", default: false },
  },
});

const RACINE = process.cwd();
const SORTIE = join(RACINE, "generated");
const MANIFESTE = join(SORTIE, "manifest.json");
const { images } = JSON.parse(readFileSync(join(RACINE, "scripts/images/prompts.json"), "utf8")) as { images: Entree[] };

async function json<T>(chemin: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${o.url}${chemin}`, init);
  if (!r.ok) throw new Error(`ComfyUI ${chemin} : HTTP ${r.status} ${await r.text().catch(() => "")}`);
  return r.json() as Promise<T>;
}

async function choisirCheckpoint(): Promise<string> {
  const info = await json<Record<string, { input: { required: { ckpt_name: [string[]] } } }>>("/object_info/CheckpointLoaderSimple");
  const dispo = info.CheckpointLoaderSimple.input.required.ckpt_name[0];
  if (!dispo.length) throw new Error("Aucun modèle dans ComfyUI/models/checkpoints.");
  if (o.checkpoint) {
    if (!dispo.includes(o.checkpoint)) throw new Error(`Modèle introuvable : ${o.checkpoint}\nDisponibles : ${dispo.join(", ")}`);
    return o.checkpoint;
  }
  console.log(`Modèles disponibles : ${dispo.join(", ")}`);
  return dispo[0];
}

/** Dimensions de génération : multiple de 8, côté max limité (VRAM), même proportion que la cible. */
function dimensions(e: Entree, sdxl: boolean) {
  if (o.natif) return { w: Math.round(e.largeur / 8) * 8, h: Math.round(e.hauteur / 8) * 8 };
  const max = sdxl ? 1024 : 768;
  const k = max / Math.max(e.largeur, e.hauteur);
  return { w: Math.max(512, Math.round((e.largeur * k) / 8) * 8), h: Math.max(512, Math.round((e.hauteur * k) / 8) * 8) };
}

function workflow(e: Entree, ckpt: string, w: number, h: number) {
  return {
    "1": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: ckpt } },
    "2": { class_type: "CLIPTextEncode", inputs: { text: e.positif, clip: ["1", 1] } },
    "3": { class_type: "CLIPTextEncode", inputs: { text: e.negatif, clip: ["1", 1] } },
    "4": { class_type: "EmptyLatentImage", inputs: { width: w, height: h, batch_size: 1 } },
    "5": { class_type: "KSampler", inputs: { model: ["1", 0], positive: ["2", 0], negative: ["3", 0], latent_image: ["4", 0], seed: e.seed, steps: Number(o.etapes), cfg: Number(o.cfg), sampler_name: "dpmpp_2m", scheduler: "karras", denoise: 1 } },
    "6": { class_type: "VAEDecode", inputs: { samples: ["5", 0], vae: ["1", 2] } },
    "7": { class_type: "SaveImage", inputs: { images: ["6", 0], filename_prefix: `zied/${e.nom}` } },
  };
}

async function generer(e: Entree, ckpt: string): Promise<Buffer> {
  const { w, h } = dimensions(e, /xl/i.test(ckpt));
  const { prompt_id } = await json<{ prompt_id: string }>("/prompt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: workflow(e, ckpt, w, h), client_id: "zied-store" }) });
  const debut = Date.now();
  for (;;) {
    await new Promise((r) => setTimeout(r, 1500));
    const hist = await json<Record<string, { outputs: Record<string, { images?: { filename: string; subfolder: string; type: string }[] }>; status?: { status_str: string } }>>(`/history/${prompt_id}`);
    const h0 = hist[prompt_id];
    if (h0?.status?.status_str === "error") throw new Error("ComfyUI a signalé une erreur (voir sa console).");
    const img = h0 && Object.values(h0.outputs).flatMap((x) => x.images ?? [])[0];
    if (img) {
      const r = await fetch(`${o.url}/view?${new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type })}`);
      return Buffer.from(await r.arrayBuffer());
    }
    if (Date.now() - debut > 15 * 60_000) throw new Error("Délai dépassé (15 min).");
  }
}

async function main() {
  mkdirSync(SORTIE, { recursive: true });
  const filtre = o.seulement?.split(",").map((s) => s.trim());
  const liste = images.filter((e) => !filtre || filtre.includes(e.nom));
  if (!liste.length) throw new Error("Aucune image sélectionnée.");

  await json("/system_stats").catch(() => {
    throw new Error(`ComfyUI ne répond pas sur ${o.url}. Lancez-le (ou passez --url http://127.0.0.1:PORT).`);
  });
  const ckpt = await choisirCheckpoint();
  console.log(`Modèle : ${ckpt} · ${liste.length} image(s)`);

  let supabase: import("@supabase/supabase-js").SupabaseClient | null = null;
  if (o.upload) {
    process.loadEnvFile(join(RACINE, ".env.local"));
    const { createClient } = await import("@supabase/supabase-js");
    if (process.env.SUPABASE_SECRET_KEY) {
      supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
    } else if (existsSync(join(RACINE, ".admin-test.local"))) {
      // Sans clé secrète : connexion avec le compte admin de test (les règles de stockage autorisent les admins)
      const [email, password] = readFileSync(join(RACINE, ".admin-test.local"), "utf8").trim().split(/\r?\n/);
      supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(`Connexion admin de test impossible : ${error.message}`);
    } else throw new Error("--upload : ajoutez SUPABASE_SECRET_KEY dans .env.local, ou créez l'admin de test (npm run admin:test).");
  }
  const manifeste: Record<string, string> = existsSync(MANIFESTE) ? JSON.parse(readFileSync(MANIFESTE, "utf8")) : {};

  for (const [i, e] of liste.entries()) {
    const fichier = join(SORTIE, `${e.nom}.webp`);
    process.stdout.write(`[${i + 1}/${liste.length}] ${e.nom} … `);
    if (!existsSync(fichier) || o.forcer) {
      const png = await generer(e, ckpt);
      // Mise à la taille cible (agrandissement Lanczos si généré plus petit), WebP qualité 86
      await sharp(png).resize(e.largeur, e.hauteur, { fit: "cover", kernel: "lanczos3" }).webp({ quality: 86 }).toFile(fichier);
      process.stdout.write("généré ");
    } else process.stdout.write("déjà là ");
    if (supabase) {
      const chemin = `${e.dossier}/${e.nom}.webp`;
      const { error } = await supabase.storage.from(e.bucket).upload(chemin, readFileSync(fichier), { contentType: "image/webp", upsert: true, cacheControl: "31536000" });
      if (error) throw new Error(`Upload ${chemin} : ${error.message}`);
      manifeste[e.nom] = supabase.storage.from(e.bucket).getPublicUrl(chemin).data.publicUrl;
      process.stdout.write("→ envoyé");
    }
    process.stdout.write("\n");
  }
  if (supabase) writeFileSync(MANIFESTE, JSON.stringify(manifeste, null, 2));
  console.log("Terminé. Images dans generated/" + (supabase ? ", URLs dans generated/manifest.json (utilisées par le seed)." : "."));
}

main().catch((e) => {
  console.error(`\n✖ ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
