import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { CreationProduit } from "@/components/admin/produits/CreationProduit";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function Nouveau() {
  const supabase = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("id, name").order("position");
  return (
    <>
      <EnTete titre="Nouveau produit" sous="Produits" />
      <div className="verre mx-4 mb-8 rounded-m p-5 lg:mx-8">
        <CreationProduit categories={categories ?? []} />
      </div>
    </>
  );
}
