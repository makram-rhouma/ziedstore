"use server";
import { requireAdmin } from "@/lib/supabase/server";

/** Palette ⌘K : commande par numéro (ZS-1042 ou 1042) et produits par nom. */
export async function rechercheAdmin(q: string) {
  const supabase = await requireAdmin();
  const t = q.trim().slice(0, 40);
  if (t.length < 2) return [];
  const num = t.match(/^(?:zs-?)?(\d{2,})$/i)?.[1];
  const propre = t.replace(/[%,()]/g, " ");
  const [commandes, produits] = await Promise.all([
    supabase.from("orders").select("id, order_number, customer_name").or(num ? `order_number.eq.ZS-${num},phone.ilike.%${num}%` : `customer_name.ilike.%${propre}%`).limit(5),
    supabase.from("products").select("id, name").ilike("name", `%${propre}%`).limit(5),
  ]);
  return [
    ...(commandes.data ?? []).map((c) => ({ href: `/admin/commandes/${c.id}`, label: `Commande ${c.order_number}`, detail: c.customer_name })),
    ...(produits.data ?? []).map((p) => ({ href: `/admin/produits/${p.id}`, label: p.name, detail: "Produit" })),
  ];
}
