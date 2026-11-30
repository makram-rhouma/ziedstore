import type { Metadata } from "next";
import { FormSuivi } from "@/components/panier/FormSuivi";
import { Zellige } from "@/components/decor/Zellige";

export const metadata: Metadata = { title: "Suivi de commande", description: "Suivez votre commande Zied Store avec son numéro et votre téléphone." };

export default async function Suivi({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n } = await searchParams;
  return (
    <>
      <header className="grain relative overflow-hidden border-b border-ligne px-4 py-12 text-center">
        <Zellige opacite={0.07} />
        <p className="eyebrow relative">Zied Store</p>
        <h1 className="relative mt-3 text-[clamp(30px,5vw,52px)] font-extrabold uppercase tracking-tight">Suivi de <span className="text-or">commande</span></h1>
      </header>
      <div className="min-h-[50vh] bg-creme px-4 py-12 text-encre">
        <FormSuivi numero={n && /^ZS-\d+$/i.test(n) ? n.toUpperCase() : ""} />
      </div>
    </>
  );
}
