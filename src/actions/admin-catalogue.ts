"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/server";

type R = { ok: true } | { ok: false; message: string };
const echec = (message: string): R => ({ ok: false, message });
const uuid = z.uuid();
const URL_STOCKAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
const image = z.union([z.literal(""), z.string().max(500).refine((u) => u.startsWith(URL_STOCKAGE), "Image non autorisée")]);
const fini = (e: { message: string; code?: string } | null): R => {
  if (e) return echec(e.code === "23505" ? "Cette valeur existe déjà." : e.message);
  revalidatePath("/admin/catalogue");
  revalidatePath("/", "layout");
  return { ok: true };
};

// ---------- Catégories ----------
const schemaCat = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/, "Slug : minuscules, chiffres et tirets"),
  image_url: image,
});

export async function enregistrerCategorie(id: string | null, d: z.input<typeof schemaCat>): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaCat.safeParse(d);
  if (!v.success) return echec(v.error.issues[0].message);
  const ligne = { ...v.data, image_url: v.data.image_url || null };
  if (id) return fini((await supabase.from("categories").update(ligne).eq("id", id)).error);
  const { count } = await supabase.from("categories").select("id", { count: "exact", head: true });
  return fini((await supabase.from("categories").insert({ ...ligne, position: count ?? 0 })).error);
}

export async function supprimerCategorie(id: string): Promise<R> {
  const supabase = await requireAdmin();
  if (!uuid.safeParse(id).success) return echec("Catégorie invalide.");
  return fini((await supabase.from("categories").delete().eq("id", id)).error);
}

/** Ordre après glisser-déposer : position = index. Fonctionne pour catégories, slides et avantages. */
export async function reordonner(table: "categories" | "hero_slides" | "features", ids: string[]): Promise<R> {
  const supabase = await requireAdmin();
  if (!["categories", "hero_slides", "features"].includes(table) || !ids.every((i) => uuid.safeParse(i).success)) return echec("Ordre invalide.");
  for (const [position, id] of ids.entries()) {
    const { error } = await supabase.from(table).update({ position }).eq("id", id);
    if (error) return echec(error.message);
  }
  return fini(null);
}

// ---------- Codes promo ----------
const schemaPromo = z.object({
  code: z.string().trim().toUpperCase().min(3).max(30).regex(/^[A-Z0-9_-]+$/, "Code : lettres, chiffres, - et _"),
  kind: z.enum(["percent", "fixed"]),
  value: z.coerce.number().positive("Valeur > 0"),
  min_order: z.coerce.number().min(0),
  expires_at: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  is_active: z.boolean(),
}).refine((p) => p.kind !== "percent" || p.value <= 90, { message: "90 % maximum", path: ["value"] });

export async function enregistrerPromo(d: z.input<typeof schemaPromo>): Promise<R> {
  const supabase = await requireAdmin();
  const v = schemaPromo.safeParse(d);
  if (!v.success) return echec(v.error.issues[0].message);
  return fini((await supabase.from("promo_codes").upsert({ ...v.data, expires_at: v.data.expires_at ? `${v.data.expires_at}T23:59:59` : null })).error);
}

export async function basculerPromo(code: string, actif: boolean): Promise<R> {
  const supabase = await requireAdmin();
  return fini((await supabase.from("promo_codes").update({ is_active: actif }).eq("code", code.slice(0, 30))).error);
}

/** Un code déjà utilisé dans une commande ne peut pas être supprimé (clé étrangère) : on le désactive. */
export async function supprimerPromo(code: string): Promise<R> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("promo_codes").delete().eq("code", code.slice(0, 30));
  if (error?.code === "23503") return echec("Code déjà utilisé dans des commandes : désactivez-le plutôt.");
  return fini(error);
}

// ---------- Avis ----------
export async function modererAvis(id: string, action: "approuver" | "masquer" | "supprimer"): Promise<R> {
  const supabase = await requireAdmin();
  if (!uuid.safeParse(id).success) return echec("Avis invalide.");
  if (action === "supprimer") return fini((await supabase.from("reviews").delete().eq("id", id)).error);
  return fini((await supabase.from("reviews").update({ is_approved: action === "approuver" }).eq("id", id)).error);
}
