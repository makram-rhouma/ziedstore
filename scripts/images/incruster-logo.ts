/**
 * Incruste le logo « Zied » (icône or) en petit sur la poitrine des vêtements générés.
 * Les modèles d'image écrivent mal les logos : on l'ajoute après coup.
 *
 *   npm run images:logo -- generated/produit-hoodie-signature-zied-noir.webp [autres fichiers…]
 *   Options : --x 0.5 --y 0.36 (position relative du centre)  --taille 0.09 (largeur relative)  --opacite 0.95
 * Le fichier d'origine est conservé ; la sortie est <nom>-logo.webp.
 */
import { readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: { x: { type: "string", default: "0.5" }, y: { type: "string", default: "0.36" }, taille: { type: "string", default: "0.09" }, opacite: { type: "string", default: "0.95" } },
});

async function incruster(fichier: string) {
  const img = sharp(fichier);
  const { width = 0, height = 0 } = await img.metadata();
  const l = Math.round(width * Number(o.taille));
  // Monogramme seul : on retire le carré noir et son cadre pour que le logo tienne sur toutes les couleurs
  const svg = readFileSync(join(process.cwd(), "logo/zied-store-icone.svg"), "utf8")
    .replace(/<rect width="512" height="512"[^>]*\/>/, "")
    .replace(/<rect x="14" y="14"[^>]*\/>/, "");
  const logo = await sharp(Buffer.from(svg), { density: 600 })
    .trim()
    .resize(l)
    .ensureAlpha(Number(o.opacite))
    .png()
    .toBuffer();
  const { height: hl = l } = await sharp(logo).metadata();
  const sortie = join(parse(fichier).dir, `${parse(fichier).name}-logo.webp`);
  await img
    .composite([{ input: logo, left: Math.round(width * Number(o.x) - l / 2), top: Math.round(height * Number(o.y) - hl / 2), blend: "over" }])
    .webp({ quality: 88 })
    .toFile(sortie);
  console.log(`✔ ${sortie}`);
}

if (!positionals.length) {
  console.error("Indiquez au moins une image : npm run images:logo -- generated/xxx.webp");
  process.exit(1);
}
(async () => {
  for (const f of positionals) await incruster(f);
})();
