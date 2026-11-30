import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { Onglets } from "@/components/admin/Onglets";
import { Avis, Categories, Promos } from "@/components/admin/catalogue/Catalogue";

export const metadata: Metadata = { title: "Catalogue" };

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { onglet = "categories" } = await searchParams;
  const supabase = await requireAdmin();
  const [{ data: cats }, { data: promos }, { data: avis }] = await Promise.all([
    supabase.from("categories").select("id, name, slug, image_url").order("position"),
    supabase.from("promo_codes").select("code, kind, value, min_order, is_active, expires_at").order("created_at", { ascending: false }),
    supabase.from("reviews").select("id, author_name, rating, comment, is_approved, created_at, product:products(name)").order("is_approved").order("created_at", { ascending: false }).limit(200),
  ]);
  const enAttente = (avis ?? []).filter((a) => !a.is_approved).length;

  return (
    <>
      <EnTete titre="Catalogue" sous="Catégories, promotions, avis" />
      <Onglets base="/admin/catalogue" actif={onglet} onglets={[["categories", "Catégories"], ["promos", "Codes promo"], ["avis", `Avis${enAttente ? ` (${enAttente})` : ""}`]]} />
      <div className="verre mx-4 rounded-m p-4 sm:p-5 lg:mx-8">
        {onglet === "promos" ? <Promos promos={promos ?? []} /> : onglet === "avis" ? <Avis avis={avis ?? []} /> : <Categories initiales={cats ?? []} />}
      </div>
    </>
  );
}
