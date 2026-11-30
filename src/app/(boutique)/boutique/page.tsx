import type { Metadata } from "next";
import { PageCatalogue } from "@/components/catalogue/PageCatalogue";

export const metadata: Metadata = { title: "Boutique", description: "Tous les vêtements Zied Store : hoodies, t-shirts, robes, vestes, sneakers. Paiement à la livraison partout en Tunisie." };

export default async function Boutique({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const titre = sp.promo === "1" ? "Les promotions" : sp.tri === "nouveautes" ? "Les nouveautés" : "La boutique";
  return <PageCatalogue titre={titre} surTitre="Zied Store — Collection Hiver" sp={sp} />;
}
