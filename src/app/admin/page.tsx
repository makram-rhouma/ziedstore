import type { Metadata } from "next";
import Link from "next/link";
import { PhoneCall, ShoppingBag } from "lucide-react";
import { getCompteurs } from "@/lib/admin/commandes";
import { EnTete } from "@/components/admin/EnTete";

export const metadata: Metadata = { title: "Tableau de bord" };

// Provisoire : le tableau de bord complet (KPI, courbes, carte) arrive avec l'étape CMS & paramètres.
export default async function Admin() {
  const { aAppeler } = await getCompteurs();
  return (
    <>
      <EnTete titre="Tableau de bord" sous="Ahla w sahla" />
      <div className="grid gap-4 px-4 sm:grid-cols-2 lg:px-8">
        <Link href="/admin/a-appeler" className="verre flex items-center gap-4 rounded-m p-5 transition hover:border-or/40">
          <span className="grid size-12 place-items-center rounded-full bg-or-grad text-[#1A1407]"><PhoneCall /></span>
          <span><b className="block text-3xl">{aAppeler}</b><span className="text-sm text-muet">commande(s) à appeler</span></span>
        </Link>
        <Link href="/admin/commandes" className="verre flex items-center gap-4 rounded-m p-5 transition hover:border-or/40">
          <span className="grid size-12 place-items-center rounded-full border border-or/40 text-or"><ShoppingBag /></span>
          <span><b className="block text-lg">Toutes les commandes</b><span className="text-sm text-muet">Filtres, bordereaux, export</span></span>
        </Link>
      </div>
    </>
  );
}
