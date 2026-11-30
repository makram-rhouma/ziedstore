import { requireAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Évite l'injection de formules à l'ouverture dans Excel
const cellule = (v: unknown) => {
  let s = String(v ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

/**
 * GET /admin/export/first-delivery?ids=a,b  (sélection)  ou  ?jour=AAAA-MM-JJ (colis prêts/expédiés ce jour-là)
 * Colonnes du fichier remis à First Delivery. TODO: aligner l'ordre/intitulés sur leur modèle d'import officiel.
 */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  try {
    const supabase = await requireAdmin();
    let q = supabase.from("orders").select("order_number, customer_name, phone, phone2, address, city, delegation, governorate, total, package_count, note, items:order_items(product_name, size, color_name, quantity)");
    const ids = (p.get("ids") ?? "").split(",").filter((i) => /^[0-9a-f-]{36}$/i.test(i));
    if (ids.length) q = q.in("id", ids);
    else {
      const jour = /^\d{4}-\d{2}-\d{2}$/.test(p.get("jour") ?? "") ? p.get("jour")! : new Date().toISOString().slice(0, 10);
      q = q.in("status", ["prete", "expediee"]).gte("updated_at", jour).lte("updated_at", `${jour}T23:59:59`);
    }
    const { data } = await q.order("created_at");
    const entete = ["Référence", "Nom", "Téléphone", "Téléphone 2", "Adresse", "Gouvernorat", "Délégation", "Montant COD (TND)", "Désignation", "Nombre de colis", "Commentaire"];
    const lignes = (data ?? []).map((o) => [
      o.order_number, o.customer_name, o.phone, o.phone2 ?? "", o.address, o.governorate, o.delegation || o.city,
      Number(o.total).toFixed(3), o.items.map((i) => `${i.quantity}x ${i.product_name} ${[i.color_name, i.size].filter(Boolean).join("/")}`).join(" + "),
      o.package_count, o.note ?? "",
    ]);
    const csv = "﻿" + [entete, ...lignes].map((l) => l.map(cellule).join(";")).join("\r\n");
    return new Response(csv, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="first-delivery-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
    });
  } catch {
    return new Response("Accès refusé.", { status: 403 });
  }
}
