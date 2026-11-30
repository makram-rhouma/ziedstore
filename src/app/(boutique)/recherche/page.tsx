import type { Metadata } from "next";
import { PageCatalogue } from "@/components/catalogue/PageCatalogue";

export const metadata: Metadata = { title: "Recherche", robots: { index: false } };

export default async function Recherche({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  return <PageCatalogue titre={q ? `Résultats pour « ${q} »` : "Rechercher un article"} surTitre="Zied Store — Recherche" sp={sp} />;
}
