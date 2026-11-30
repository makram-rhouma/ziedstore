"use client";
import { createClient } from "@/lib/supabase/client";

const LARGEUR_MAX = 1600;

/**
 * Convertit une image en WebP (qualité 0,85), réduite à 1600 px de large au plus.
 * `recadrer` : coupe au centre au format 4:5 (photos produit).
 */
export async function versWebp(fichier: File, recadrer = false): Promise<Blob> {
  const img = await createImageBitmap(fichier);
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (recadrer) {
    const cible = 4 / 5;
    if (sw / sh > cible) { sw = Math.round(sh * cible); sx = Math.round((img.width - sw) / 2); }
    else { sh = Math.round(sw / cible); sy = Math.round((img.height - sh) / 2); }
  }
  const echelle = Math.min(1, LARGEUR_MAX / sw);
  const canvas = new OffscreenCanvas(Math.round(sw * echelle), Math.round(sh * echelle));
  canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
}

/** Téléverse dans un bucket public (RLS : admin uniquement) et renvoie l'URL publique. */
export async function televerser(bucket: "products" | "media", dossier: string, contenu: Blob, extension: string): Promise<string> {
  const supabase = createClient();
  const chemin = `${dossier}/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(chemin, contenu, {
    contentType: extension === "glb" ? "model/gltf-binary" : contenu.type || undefined,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(chemin).data.publicUrl;
}

/** Image → WebP → bucket. Les SVG/GIF sont refusés (photos uniquement). */
export async function televerserImage(bucket: "products" | "media", dossier: string, fichier: File, recadrer = false) {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(fichier.type)) throw new Error(`${fichier.name} : format non pris en charge (JPG, PNG, WebP).`);
  if (fichier.size > 25 * 1024 * 1024) throw new Error(`${fichier.name} : 25 Mo maximum.`);
  return televerser(bucket, dossier, await versWebp(fichier, recadrer), "webp");
}
