import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories } from "@/lib/catalogue";
import { PageCatalogue } from "@/components/catalogue/PageCatalogue";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await getCategories()).find((c) => c.slug === slug);
  return cat ? { title: cat.name, description: `${cat.name} — vêtements premium Zied Store, livrés partout en Tunisie.` } : {};
}

export default async function Categorie({ params, searchParams }: Props) {
  const { slug } = await params;
  const cat = (await getCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  return <PageCatalogue titre={`Collection ${cat.name}`} surTitre="Zied Store — Catégorie" sp={await searchParams} categorie={slug} />;
}
