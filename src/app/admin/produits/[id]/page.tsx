import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { FormProduit } from "@/components/admin/produits/FormProduit";
import { Photos } from "@/components/admin/produits/Photos";
import { Variantes } from "@/components/admin/produits/Variantes";
import { Medias3D } from "@/components/admin/produits/Medias3D";
import type { DonneesProduit } from "@/actions/admin-produits";

export const metadata: Metadata = { title: "Produit" };

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="verre rounded-m p-4 sm:p-5">
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muet">{titre}</h2>
      {children}
    </section>
  );
}

export default async function EditionProduit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await requireAdmin();
  const [{ data: p }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, images:product_images(url, color_name, position), variants:product_variants(id, color_name, color_hex, size, stock, sku)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("id, name").order("position"),
  ]);
  if (!p) notFound();
  const photos = [...p.images].sort((a, b) => a.position - b.position).map((i) => ({ url: i.url, color_name: i.color_name }));
  const initial: DonneesProduit = {
    name: p.name,
    slug: p.slug,
    description: p.description ?? "",
    details: p.details ?? "",
    category_id: p.category_id ?? "",
    gender: (p.gender ?? "") as DonneesProduit["gender"],
    price: p.price,
    compare_at_price: p.compare_at_price ?? "",
    weight_grams: p.weight_grams ?? "",
    is_published: p.is_published,
    is_featured: p.is_featured,
  };

  return (
    <>
      <EnTete titre={p.name} sous="Produits">
        <Link href="/admin/produits" className="flex h-11 items-center gap-2 rounded-[10px] border border-ligne px-4 text-sm">
          <ArrowLeft className="size-4" /> Liste
        </Link>
        {p.is_published && (
          <a href={`/produit/${p.slug}`} target="_blank" rel="noopener" className="flex h-11 items-center gap-2 rounded-[10px] border border-or/50 px-4 text-sm text-or-clair">
            <ExternalLink className="size-4" /> Voir sur le site
          </a>
        )}
      </EnTete>
      <div className="flex flex-col gap-4 px-4 lg:px-8">
        <Section titre="Informations">
          <FormProduit id={p.id} categories={categories ?? []} initial={initial} />
        </Section>
        <Section titre="Variantes couleur × taille et stock">
          <Variantes id={p.id} initiales={p.variants} />
        </Section>
        <Section titre="Photos">
          <Photos id={p.id} initiales={photos} couleurs={[...new Set(p.variants.map((v) => v.color_name))]} />
        </Section>
        <Section titre="3D et 360°">
          <Medias3D id={p.id} nom={p.name} modele={p.model_3d_url} spin={p.spin_images} />
        </Section>
      </div>
    </>
  );
}
