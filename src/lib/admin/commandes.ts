import "server-only";
import { requireAdmin } from "@/lib/supabase/server";

export const SELECT_DETAIL = `*,
  items:order_items(id, product_id, variant_id, product_name, color_name, size, unit_price, quantity),
  appels:order_calls(id, outcome, note, created_at),
  historique:order_status_history(id, status, created_at)`;

export async function getDetailCommande(id: string) {
  const supabase = await requireAdmin();
  const { data } = await supabase.from("orders").select(SELECT_DETAIL).eq("id", id).maybeSingle();
  if (!data) return null;
  // Historique client (même téléphone) : aide à repérer les clients à risque
  const { data: passe } = await supabase.from("orders").select("status").eq("phone", data.phone).neq("id", id);
  const annulees = (passe ?? []).filter((o) => o.status === "annulee").length;
  const retours = (passe ?? []).filter((o) => o.status === "retournee").length;
  const livrees = (passe ?? []).filter((o) => o.status === "livree").length;
  return {
    ...data,
    client: { total: passe?.length ?? 0, annulees, retours, livrees, risque: annulees + retours >= 2 && annulees + retours > livrees },
  };
}
export type DetailCommande = NonNullable<Awaited<ReturnType<typeof getDetailCommande>>>;

export async function getFileAppels() {
  const supabase = await requireAdmin();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, governorate, total, call_attempts, status, created_at")
    .in("status", ["nouvelle", "injoignable"])
    .order("created_at", { ascending: true })
    .limit(200);
  return data ?? [];
}

export type FiltresCommandes = { q?: string; statut?: string; gouv?: string; du?: string; au?: string };

export async function getCommandes(f: FiltresCommandes) {
  const supabase = await requireAdmin();
  let q = supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, governorate, city, total, status, call_attempts, tracking_number, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(300);
  if (f.statut) q = q.eq("status", f.statut);
  if (f.gouv) q = q.eq("governorate", f.gouv);
  if (f.du) q = q.gte("created_at", f.du);
  if (f.au) q = q.lte("created_at", `${f.au}T23:59:59`);
  if (f.q) {
    const t = f.q.replace(/[%,()]/g, " ").trim().slice(0, 40);
    q = q.or(`order_number.ilike.%${t}%,customer_name.ilike.%${t}%,phone.ilike.%${t.replace(/\D/g, "") || t}%,tracking_number.ilike.%${t}%`);
  }
  const { data, count } = await q;
  return { commandes: data ?? [], total: count ?? 0 };
}

export async function getCompteurs() {
  const supabase = await requireAdmin();
  const { count } = await supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["nouvelle", "injoignable"]);
  return { aAppeler: count ?? 0 };
}
