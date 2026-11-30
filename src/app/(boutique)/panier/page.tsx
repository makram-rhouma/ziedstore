import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { ContenuPanier } from "@/components/panier/ContenuPanier";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false } };

export default async function PagePanier() {
  const s = await getSettings();
  return (
    <div className="min-h-[70vh] bg-creme px-4 py-10 text-encre lg:py-14">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 text-3xl font-extrabold uppercase tracking-tight">Mon <span className="text-or">panier</span></h1>
        <ContenuPanier tarifs={{ seuil: Number(s.free_shipping_threshold), frais: Number(s.shipping_fee) }} />
      </div>
    </div>
  );
}
