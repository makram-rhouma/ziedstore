import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { ListeProduits } from "@/components/admin/produits/ListeProduits";
import { ImportExportCsv } from "@/components/admin/produits/ImportCsv";
import { TirerPourRafraichir } from "@/components/admin/TirerPourRafraichir";

export const metadata: Metadata = { title: "Produits" };

export default async function Produits({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const supabase = await requireAdmin();
  let req = supabase
    .from("products")
    .select("id, name, slug, price, is_published, is_featured, category:categories(name), images:product_images(url, position), variants:product_variants(stock)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (q) req = req.ilike("name", `%${q.replace(/[%,()]/g, " ").slice(0, 40)}%`);
  const [{ data }, { data: s }] = await Promise.all([req, supabase.from("store_settings").select("low_stock_threshold").eq("id", 1).single()]);
  const produits = (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    is_published: p.is_published,
    is_featured: p.is_featured,
    categorie: p.category?.name ?? null,
    image: [...p.images].sort((a, b) => a.position - b.position)[0]?.url ?? null,
    stock: p.variants.reduce((n, v) => n + v.stock, 0),
    nbVariantes: p.variants.length,
  }));

  return (
    <TirerPourRafraichir>
      <EnTete titre="Produits" sous={`${produits.length} produit${produits.length > 1 ? "s" : ""}`}>
        <ImportExportCsv />
        <Link href="/admin/produits/nouveau" className="flex h-11 items-center gap-2 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">
          <Plus className="size-4" /> Nouveau produit
        </Link>
      </EnTete>
      <form className="mx-4 mb-4 lg:mx-8">
        <label htmlFor="q" className="sr-only">Rechercher</label>
        <input id="q" name="q" defaultValue={q} placeholder="Rechercher un produit…" className="h-11 w-full max-w-md rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm" />
      </form>
      <ListeProduits produits={produits} seuil={s?.low_stock_threshold ?? 3} />
    </TirerPourRafraichir>
  );
}
