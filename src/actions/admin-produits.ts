"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/server";
import { lireCsv } from "@/lib/csv";
import { slugifier } from "@/lib/slug";

type R<T = object> = ({ ok: true } & T) | { ok: false; message: string };
const echec = (message: string) => ({ ok: false as const, message });
const uuid = z.uuid();
const URL_STOCKAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
// N'accepte que des fichiers de nos buckets (ou les illustrations locales)
const urlMedia = z.string().max(500).refine((u) => u.startsWith(URL_STOCKAGE) || /^\/produits\/[\w-]+\.svg$/.test(u), "Fichier non autorisé");


const rafraichir = (slug?: string) => {
  revalidatePath("/admin/produits", "layout");
  revalidatePath("/", "layout"); // boutique : accueil, catalogue, fiches
  if (slug) revalidatePath(`/produit/${slug}`);
};

const schemaProduit = z
  .object({
    name: z.string().trim().min(2, "Nom obligatoire").max(120),
    slug: z.string().trim().max(120), // nettoyé par slugifier() : espaces et accents acceptés
    description: z.string().trim().max(4000),
    details: z.string().trim().max(2000),
    category_id: z.union([z.literal(""), z.uuid()]),
    gender: z.union([z.literal(""), z.enum(["homme", "femme", "unisexe"])]),
    price: z.coerce.number().min(0, "Prix invalide").max(100000),
    compare_at_price: z.union([z.literal(""), z.coerce.number().min(0).max(100000)]),
    weight_grams: z.union([z.literal(""), z.coerce.number().int().min(0).max(50000)]),
    is_published: z.boolean(),
    is_featured: z.boolean(),
  })
  .refine((p) => p.compare_at_price === "" || Number(p.compare_at_price) > p.price, { message: "Le prix barré doit être supérieur au prix", path: ["compare_at_price"] });
export type DonneesProduit = z.input<typeof schemaProduit>;

/** Crée ou met à jour la fiche (sans photos ni variantes). */
export async function enregistrerProduit(id: string | null, donnees: DonneesProduit): Promise<R<{ id: string; slug: string }>> {
  const supabase = await requireAdmin();
  const d = schemaProduit.safeParse(donnees);
  if (!d.success) return echec(d.error.issues[0].message);
  if (id && !uuid.safeParse(id).success) return echec("Produit invalide.");
  const ligne = {
    ...d.data,
    slug: slugifier(d.data.slug || d.data.name),
    description: d.data.description || null,
    details: d.data.details || null,
    category_id: d.data.category_id || null,
    gender: d.data.gender || null,
    compare_at_price: d.data.compare_at_price === "" ? null : Number(d.data.compare_at_price),
    weight_grams: d.data.weight_grams === "" ? null : Number(d.data.weight_grams),
  };
  if (!id) {
    const base = slugifier(ligne.slug) || "produit";
    const { data: pris } = await supabase.from("products").select("slug").like("slug", `${base}%`);
    const existants = new Set((pris ?? []).map((p) => p.slug));
    let n = 2;
    ligne.slug = base;
    while (existants.has(ligne.slug)) ligne.slug = `${base}-${n++}`;
  }
  const req = id ? supabase.from("products").update(ligne).eq("id", id) : supabase.from("products").insert(ligne);
  const { data, error } = await req.select("id, slug").single();
  if (error) return echec(error.code === "23505" ? "Ce slug existe déjà : choisissez-en un autre." : error.message);
  rafraichir(data.slug);
  return { ok: true, id: data.id, slug: data.slug };
}

export async function basculerProduit(id: string, champ: "is_published" | "is_featured", valeur: boolean): Promise<R> {
  const supabase = await requireAdmin();
  if (!uuid.safeParse(id).success) return echec("Produit invalide.");
  const { error } = await supabase.from("products").update(champ === "is_published" ? { is_published: valeur } : { is_featured: valeur }).eq("id", id);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/** Copie la fiche, les photos et les variantes (stock à 0), en brouillon. */
export async function dupliquerProduit(id: string): Promise<R<{ id: string }>> {
  const supabase = await requireAdmin();
  const { data: p } = await supabase.from("products").select("*, product_images(*), product_variants(*)").eq("id", id).single();
  if (!p) return echec("Produit introuvable.");
  const suffixe = Date.now().toString(36).slice(-4);
  const { data: copie, error } = await supabase
    .from("products")
    .insert({ name: `${p.name} (copie)`, slug: `${p.slug}-copie-${suffixe}`, description: p.description, details: p.details, category_id: p.category_id, gender: p.gender, price: p.price, compare_at_price: p.compare_at_price, weight_grams: p.weight_grams, model_3d_url: p.model_3d_url, spin_images: p.spin_images, is_published: false, is_featured: false })
    .select("id")
    .single();
  if (error || !copie) return echec(error?.message ?? "Copie impossible.");
  await Promise.all([
    p.product_images.length && supabase.from("product_images").insert(p.product_images.map((i) => ({ product_id: copie.id, url: i.url, color_name: i.color_name, position: i.position }))),
    p.product_variants.length && supabase.from("product_variants").insert(p.product_variants.map((v) => ({ product_id: copie.id, color_name: v.color_name, color_hex: v.color_hex, size: v.size, stock: 0 }))),
  ]);
  rafraichir();
  return { ok: true, id: copie.id };
}

/** Suppression définitive. Les commandes passées gardent leurs lignes (nom, prix) : liens mis à NULL. */
export async function supprimerProduit(id: string): Promise<R> {
  const supabase = await requireAdmin();
  if (!uuid.safeParse(id).success) return echec("Produit invalide.");
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/** Remplace la liste ordonnée des photos (url + couleur). */
export async function enregistrerPhotos(id: string, photos: { url: string; color_name: string | null }[]): Promise<R> {
  const supabase = await requireAdmin();
  const p = z.array(z.object({ url: urlMedia, color_name: z.string().trim().max(40).nullable() })).max(40).safeParse(photos);
  if (!uuid.safeParse(id).success || !p.success) return echec(p.error?.issues[0]?.message ?? "Photos invalides.");
  const { error: e1 } = await supabase.from("product_images").delete().eq("product_id", id);
  if (e1) return echec(e1.message);
  if (p.data.length) {
    const { error } = await supabase.from("product_images").insert(p.data.map((ph, position) => ({ product_id: id, url: ph.url, color_name: ph.color_name || null, position })));
    if (error) return echec(error.message);
  }
  rafraichir();
  return { ok: true };
}

const schemaVariante = z.object({
  id: z.uuid().optional(),
  color_name: z.string().trim().min(1).max(40),
  color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  size: z.string().trim().min(1).max(12),
  stock: z.number().int().min(0).max(100000),
  sku: z.string().trim().max(60).nullable().optional(),
});

/** Grille couleur × taille : met à jour, crée, et supprime les variantes retirées. */
export async function enregistrerVariantes(id: string, variantes: z.input<typeof schemaVariante>[]): Promise<R> {
  const supabase = await requireAdmin();
  const v = z.array(schemaVariante).max(200).safeParse(variantes);
  if (!uuid.safeParse(id).success || !v.success) return echec(v.error?.issues[0]?.message ?? "Variantes invalides.");
  const cles = new Set(v.data.map((x) => `${x.color_name}|${x.size}`));
  if (cles.size !== v.data.length) return echec("Deux variantes ont la même couleur et la même taille.");

  const { data: existantes } = await supabase.from("product_variants").select("id").eq("product_id", id);
  const gardees = new Set(v.data.filter((x) => x.id).map((x) => x.id));
  const aSupprimer = (existantes ?? []).filter((e) => !gardees.has(e.id)).map((e) => e.id);
  if (aSupprimer.length) {
    const { error } = await supabase.from("product_variants").delete().in("id", aSupprimer);
    if (error) return echec(error.message);
  }
  for (const x of v.data) {
    const ligne = { product_id: id, color_name: x.color_name, color_hex: x.color_hex, size: x.size, stock: x.stock, sku: x.sku || null };
    const { error } = x.id ? await supabase.from("product_variants").update(ligne).eq("id", x.id).eq("product_id", id) : await supabase.from("product_variants").insert(ligne);
    if (error) return echec(error.code === "23505" ? `SKU ou combinaison déjà utilisée (${x.color_name} / ${x.size}).` : error.message);
  }
  rafraichir();
  return { ok: true };
}

export async function enregistrer3D(id: string, modele: string | null, spin: string[]): Promise<R> {
  const supabase = await requireAdmin();
  const ok = z.object({ modele: urlMedia.nullable(), spin: z.array(urlMedia).max(72) }).safeParse({ modele, spin });
  if (!uuid.safeParse(id).success || !ok.success) return echec(ok.error?.issues[0]?.message ?? "Fichiers invalides.");
  if (modele && !modele.toLowerCase().endsWith(".glb")) return echec("Le modèle 3D doit être un fichier .glb.");
  const { error } = await supabase.from("products").update({ model_3d_url: modele, spin_images: spin }).eq("id", id);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/**
 * Import CSV (une ligne par variante) : slug;nom;categorie;genre;prix;prix_barre;publie;couleur;couleur_hex;taille;stock;sku
 * Crée ou met à jour les produits (par slug) et leurs variantes (par couleur + taille). Les photos ne sont pas importées.
 */
export async function importerProduits(texte: string): Promise<R<{ produits: number; variantes: number; erreurs: string[] }>> {
  const supabase = await requireAdmin();
  if (texte.length > 2_000_000) return echec("Fichier trop volumineux (2 Mo max).");
  const [entete, ...lignes] = lireCsv(texte);
  if (!entete) return echec("Fichier vide.");
  const col = (n: string) => entete.findIndex((h) => h.trim().toLowerCase() === n);
  const idx = Object.fromEntries(["slug", "nom", "categorie", "genre", "prix", "prix_barre", "publie", "couleur", "couleur_hex", "taille", "stock", "sku"].map((n) => [n, col(n)]));
  if (idx.slug < 0 || idx.nom < 0 || idx.prix < 0) return echec("Colonnes obligatoires : slug, nom, prix.");

  const { data: cats } = await supabase.from("categories").select("id, slug");
  const erreurs: string[] = [];
  const produits = new Map<string, string>();
  let nbVariantes = 0;
  const val = (l: string[], n: string) => (idx[n] >= 0 ? (l[idx[n]] ?? "").trim() : "");
  const nombre = (s: string) => Number(s.replace(",", "."));

  for (const [k, l] of lignes.slice(0, 2000).entries()) {
    const n = k + 2;
    const slug = slugifier(val(l, "slug") || val(l, "nom"));
    if (!slug || !val(l, "nom") || !(nombre(val(l, "prix")) >= 0)) { erreurs.push(`Ligne ${n} : slug, nom ou prix manquant.`); continue; }
    if (!produits.has(slug)) {
      const genre = val(l, "genre").toLowerCase();
      const barre = val(l, "prix_barre") ? nombre(val(l, "prix_barre")) : null;
      const { data, error } = await supabase.from("products").upsert({
        slug, name: val(l, "nom").slice(0, 120), price: nombre(val(l, "prix")),
        compare_at_price: barre && barre > nombre(val(l, "prix")) ? barre : null,
        category_id: cats?.find((c) => c.slug === val(l, "categorie").toLowerCase())?.id ?? null,
        gender: ["homme", "femme", "unisexe"].includes(genre) ? genre : null,
        is_published: ["1", "oui", "true", "vrai"].includes(val(l, "publie").toLowerCase()),
      }, { onConflict: "slug" }).select("id").single();
      if (error || !data) { erreurs.push(`Ligne ${n} : ${error?.message ?? "produit non enregistré"}`); continue; }
      produits.set(slug, data.id);
    }
    if (val(l, "couleur") && val(l, "taille")) {
      const hex = /^#[0-9a-f]{6}$/i.test(val(l, "couleur_hex")) ? val(l, "couleur_hex") : "#000000";
      const { error } = await supabase.from("product_variants").upsert(
        { product_id: produits.get(slug)!, color_name: val(l, "couleur").slice(0, 40), color_hex: hex, size: val(l, "taille").slice(0, 12), stock: Math.max(0, Math.trunc(nombre(val(l, "stock")) || 0)), sku: val(l, "sku") || null },
        { onConflict: "product_id,color_name,size" },
      );
      if (error) erreurs.push(`Ligne ${n} : ${error.message}`);
      else nbVariantes++;
    }
  }
  rafraichir();
  return { ok: true, produits: produits.size, variantes: nbVariantes, erreurs: erreurs.slice(0, 20) };
}
