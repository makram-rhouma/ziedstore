import { requireAdmin } from "@/lib/supabase/server";
import { ecrireCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

/** Export CSV du catalogue (une ligne par variante), réimportable tel quel. */
export async function GET() {
  try {
    const supabase = await requireAdmin();
    const { data } = await supabase
      .from("products")
      .select("slug, name, gender, price, compare_at_price, is_published, category:categories(slug), variants:product_variants(color_name, color_hex, size, stock, sku)")
      .order("name");
    const lignes: unknown[][] = [["slug", "nom", "categorie", "genre", "prix", "prix_barre", "publie", "couleur", "couleur_hex", "taille", "stock", "sku"]];
    for (const p of data ?? []) {
      const base = [p.slug, p.name, p.category?.slug ?? "", p.gender ?? "", Number(p.price).toFixed(3), p.compare_at_price ? Number(p.compare_at_price).toFixed(3) : "", p.is_published ? "oui" : "non"];
      if (!p.variants.length) lignes.push([...base, "", "", "", "", ""]);
      for (const v of p.variants) lignes.push([...base, v.color_name, v.color_hex, v.size, v.stock, v.sku ?? ""]);
    }
    return new Response(ecrireCsv(lignes), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="produits-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Accès refusé.", { status: 403 });
  }
}
