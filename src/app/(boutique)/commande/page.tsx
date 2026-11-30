import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { FormCommande } from "@/components/panier/FormCommande";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default async function PageCommande() {
  const s = await getSettings();
  return (
    <div className="min-h-[70vh] bg-creme px-4 py-10 text-encre lg:px-7 lg:py-14">
      <div className="mx-auto max-w-[1180px]">
        <p className="eyebrow !text-or-sombre">Paiement à la livraison</p>
        <h1 className="mb-8 mt-2 text-3xl font-extrabold uppercase tracking-tight">Finaliser ma <span className="text-or">commande</span></h1>
        <FormCommande tarifs={{ seuil: Number(s.free_shipping_threshold), frais: Number(s.shipping_fee) }} />
      </div>
    </div>
  );
}
