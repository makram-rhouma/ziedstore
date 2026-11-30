"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/server";
import { GOUVERNORATS, normaliserTel } from "@/lib/format";
import { MODIFIABLE, RESULTATS_APPEL, transitionValide, type Statut } from "@/lib/admin/statuts";

type R = { ok: true } | { ok: false; message: string };
const uuid = z.uuid();
const echec = (message: string): R => ({ ok: false, message });
const rafraichir = () => {
  revalidatePath("/admin", "layout");
};

/** Résultat d'un appel de confirmation (RPC log_call : historique + statut + tentatives). */
export async function enregistrerAppel(orderId: string, resultat: string, note: string): Promise<R> {
  const supabase = await requireAdmin();
  if (!uuid.safeParse(orderId).success || !RESULTATS_APPEL.some((r) => r.valeur === resultat)) return echec("Données invalides.");
  const { error } = await supabase.rpc("log_call", { p_order_id: orderId, p_outcome: resultat, p_note: note.trim().slice(0, 500) || undefined });
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/** Changement de statut groupé, limité aux transitions autorisées. */
export async function changerStatut(ids: string[], vers: Statut): Promise<R & { modifiees?: number; ignorees?: number }> {
  const supabase = await requireAdmin();
  const sures = ids.filter((i) => uuid.safeParse(i).success).slice(0, 200);
  if (!sures.length) return echec("Aucune commande sélectionnée.");
  const { data } = await supabase.from("orders").select("id, status").in("id", sures);
  const ok = (data ?? []).filter((o) => transitionValide(o.status, vers)).map((o) => o.id);
  if (!ok.length) return echec("Aucune commande ne peut passer à ce statut depuis son statut actuel.");
  const { error } = await supabase.from("orders").update({ status: vers }).in("id", ok);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true, modifiees: ok.length, ignorees: sures.length - ok.length };
}

const schemaAdresse = z.object({
  first_name: z.string().trim().min(1).max(60),
  last_name: z.string().trim().min(1).max(60),
  phone: z.string().transform((v, c) => normaliserTel(v) ?? (c.addIssue({ code: "custom", message: "Téléphone invalide" }), "")),
  phone2: z.string().transform((v) => (v.trim() ? normaliserTel(v) : null)),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(1).max(80),
  delegation: z.string().trim().max(80),
  governorate: z.enum(GOUVERNORATS),
  package_count: z.coerce.number().int().min(1).max(20),
  internal_note: z.string().trim().max(1000),
});

export async function modifierLivraison(orderId: string, donnees: z.input<typeof schemaAdresse>): Promise<R> {
  const supabase = await requireAdmin();
  const d = schemaAdresse.safeParse(donnees);
  if (!uuid.safeParse(orderId).success || !d.success) return echec(d.error?.issues[0]?.message ?? "Données invalides.");
  const { error } = await supabase
    .from("orders")
    .update({ ...d.data, customer_name: `${d.data.first_name} ${d.data.last_name}`, delegation: d.data.delegation || null, internal_note: d.data.internal_note || null })
    .eq("id", orderId);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/** Articles et frais avant préparation (RPC : stock remis puis repris, totaux recalculés). */
export async function modifierArticles(orderId: string, items: { variant_id: string; quantity: number; unit_price?: number }[], frais: number | null): Promise<R> {
  const supabase = await requireAdmin();
  const lignes = z.array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(50), unit_price: z.number().min(0).max(100000).optional() })).min(1).max(50).safeParse(items);
  if (!uuid.safeParse(orderId).success || !lignes.success) return echec("Articles invalides.");
  if (frais != null && !(frais >= 0 && frais <= 1000)) return echec("Frais de livraison invalides.");
  const { data: o } = await supabase.from("orders").select("status").eq("id", orderId).single();
  if (!o || !MODIFIABLE.includes(o.status as Statut)) return echec("Cette commande n'est plus modifiable.");
  const { error } = await supabase.rpc("admin_set_order_items", { p_order_id: orderId, p_items: lignes.data, p_shipping_fee: frais ?? undefined });
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

export async function definirSuivi(orderId: string, numero: string): Promise<R> {
  const supabase = await requireAdmin();
  const n = numero.trim().slice(0, 60);
  if (!uuid.safeParse(orderId).success) return echec("Commande invalide.");
  const { error } = await supabase.from("orders").update({ tracking_number: n || null }).eq("id", orderId);
  if (error) return echec(error.message);
  rafraichir();
  return { ok: true };
}

/** Variantes à ajouter dans une commande (produits publiés ou non). */
export async function chercherVariantes(q: string) {
  const supabase = await requireAdmin();
  const t = q.trim().replace(/[%,()]/g, " ").slice(0, 40);
  if (t.length < 2) return [];
  const { data } = await supabase
    .from("products")
    .select("name, price, variants:product_variants(id, color_name, size, stock)")
    .ilike("name", `%${t}%`)
    .limit(8);
  return (data ?? []).flatMap((p) => p.variants.map((v) => ({ ...v, nom: p.name, prix: Number(p.price) })));
}
