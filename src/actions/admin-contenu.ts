"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/server";

type R = { ok: true } | { ok: false; message: string };
const echec = (message: string): R => ({ ok: false, message });
const uuid = z.uuid();
const URL_STOCKAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
const image = z.union([z.literal(""), z.string().max(500).refine((u) => u.startsWith(URL_STOCKAGE) || u.startsWith("/"), "Image non autorisée")]);
const lien = z.union([z.literal(""), z.string().max(300).refine((u) => u.startsWith("/") || /^https:\/\//.test(u), "Lien : /chemin ou https://…")]);
const texte = (max: number) => z.string().trim().max(max);
const vide = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === "" ? null : v])) as { [K in keyof T]: T[K] | null };
const fini = (e: { message: string } | null, chemin = "/admin/contenu"): R => {
  if (e) return echec(e.message);
  revalidatePath(chemin);
  revalidatePath("/", "layout");
  return { ok: true };
};

// ---------- Slides du hero ----------
const schemaSlide = z.object({
  eyebrow: texte(60), title: texte(80).min(2, "Titre obligatoire"), highlight: texte(80), subtitle: texte(240),
  cta_label: texte(40), cta_href: lien, image_url: image, image_mobile_url: image, is_active: z.boolean(),
});
export type DonneesSlide = z.input<typeof schemaSlide>;

export async function enregistrerSlide(id: string | null, d: DonneesSlide): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaSlide.safeParse(d);
  if (!v.success) return echec(v.error.issues[0].message);
  const ligne = { ...vide(v.data), title: v.data.title, is_active: v.data.is_active };
  if (id) return fini((await supabase.from("hero_slides").update(ligne).eq("id", id)).error);
  const { count } = await supabase.from("hero_slides").select("id", { count: "exact", head: true });
  return fini((await supabase.from("hero_slides").insert({ ...ligne, position: count ?? 0 })).error);
}

// ---------- Bannières et pop-up ----------
const schemaBanniere = z.object({
  placement: z.enum(["promo_accueil", "haut_boutique", "popup", "annonce"]),
  title: texte(80), subtitle: texte(240), badge: texte(40), cta_label: texte(40), cta_href: lien, image_url: image,
  starts_at: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)]),
  ends_at: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)]),
  is_active: z.boolean(),
}).refine((b) => !b.starts_at || !b.ends_at || b.starts_at < b.ends_at, { message: "La fin doit être après le début", path: ["ends_at"] });
export type DonneesBanniere = z.input<typeof schemaBanniere>;

export async function enregistrerBanniere(id: string | null, d: DonneesBanniere): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaBanniere.safeParse(d);
  if (!v.success) return echec(v.error.issues[0].message);
  // Les dates saisies sont à l'heure de Tunis (UTC+1, sans heure d'été)
  const date = (s: string) => (s ? `${s}:00+01:00` : null);
  const ligne = { ...vide(v.data), placement: v.data.placement, is_active: v.data.is_active, starts_at: date(v.data.starts_at), ends_at: date(v.data.ends_at) };
  return fini((id ? await supabase.from("banners").update(ligne).eq("id", id) : await supabase.from("banners").insert(ligne)).error);
}

// ---------- Avantages ----------
const schemaAvantage = z.object({ icon: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, "Icône lucide (ex. truck)"), title: texte(60).min(2), subtitle: texte(80), is_active: z.boolean() });
export async function enregistrerAvantage(id: string | null, d: z.input<typeof schemaAvantage>): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaAvantage.safeParse(d);
  if (!v.success) return echec(v.error.issues[0].message);
  const ligne = { ...v.data, subtitle: v.data.subtitle || null };
  if (id) return fini((await supabase.from("features").update(ligne).eq("id", id)).error);
  const { count } = await supabase.from("features").select("id", { count: "exact", head: true });
  return fini((await supabase.from("features").insert({ ...ligne, position: count ?? 0 })).error);
}

/** Suppression d'une ligne de contenu (slide, bannière, avantage). */
export async function supprimerContenu(table: "hero_slides" | "banners" | "features", id: string): Promise<R> {
  const supabase = await requireAdmin();
  if (!["hero_slides", "banners", "features"].includes(table) || !uuid.safeParse(id).success) return echec("Élément invalide.");
  return fini((await supabase.from(table).delete().eq("id", id)).error);
}

// ---------- Pages (Markdown) ----------
export async function enregistrerPage(slug: string, titre: string, contenu: string): Promise<R> {
  const supabase = await requireAdmin();
  const v = z.object({ slug: z.string().regex(/^[a-z0-9-]{2,60}$/), titre: texte(80).min(2), contenu: z.string().max(50000) }).safeParse({ slug, titre, contenu });
  if (!v.success) return echec(v.error.issues[0].message);
  const { error } = await supabase.from("pages").upsert({ slug, title: v.data.titre, content: v.data.contenu, updated_at: new Date().toISOString() });
  if (!error) revalidatePath(`/${slug}`);
  return fini(error);
}

// ---------- Paramètres de la boutique ----------
const tel = z.union([z.literal(""), z.string().trim().regex(/^(\+?216)?\s?[2-9]\d(\s?\d){6}$/, "Téléphone tunisien invalide")]);
const url = z.union([z.literal(""), z.url().max(200).refine((u) => u.startsWith("https://"), "Lien https:// attendu")]);
const schemaParametres = z.object({
  store_name: texte(60).min(2), slogan: texte(80), phone: tel, whatsapp: tel, email: z.union([z.literal(""), z.email()]), address: texte(200),
  matricule_fiscal: texte(40), rne: texte(40), instagram_url: url, facebook_url: url, tiktok_url: url,
  announcement: texte(160), carrier_name: texte(60).min(2), carrier_phone: tel,
  free_shipping_threshold: z.coerce.number().min(0).max(10000), shipping_fee: z.coerce.number().min(0).max(500),
  return_days: z.coerce.number().int().min(0).max(90), low_stock_threshold: z.coerce.number().int().min(0).max(100),
  theme_event: z.enum(["aucun", "ramadan", "aid", "soldes", "rentree"]), logo_url: image, favicon_url: image,
}).partial();
export type DonneesParametres = z.input<typeof schemaParametres>;

export async function enregistrerParametres(d: DonneesParametres): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaParametres.safeParse(d);
  if (!v.success) return echec(`${v.error.issues[0].path.join(".")} : ${v.error.issues[0].message}`);
  const d2 = v.data;
  // Champs NOT NULL : jamais vidés (vide() ne touche qu'aux chaînes facultatives)
  const ligne = {
    ...vide(d2), store_name: d2.store_name, carrier_name: d2.carrier_name, theme_event: d2.theme_event,
    free_shipping_threshold: d2.free_shipping_threshold, shipping_fee: d2.shipping_fee, return_days: d2.return_days, low_stock_threshold: d2.low_stock_threshold,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from("store_settings").update(ligne).eq("id", 1);
  return fini(error, "/admin/parametres");
}
