import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { FormProduit } from "@/components/admin/produits/FormProduit";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function Nouveau() {
  const supabase = await requireAdmin();
  const { data: categories } = await supabase.from("categories").select("id, name").order("position");
  return (
    <>
      <EnTete titre="Nouveau produit" sous="Produits" />
      <div className="verre mx-4 rounded-m p-5 lg:mx-8">
        <FormProduit
          id={null}
          categories={categories ?? []}
          initial={{ name: "", slug: "", description: "", details: "", category_id: "", gender: "", price: "", compare_at_price: "", weight_grams: "", is_published: false, is_featured: false }}
        />
      </div>
    </>
  );
}
