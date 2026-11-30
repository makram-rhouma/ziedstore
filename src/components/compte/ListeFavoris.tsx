"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { produitsParIds } from "@/actions/catalogue";
import type { ProduitCarte } from "@/lib/catalogue";
import { useFavoris } from "@/stores/favoris";
import { useHydrate } from "@/lib/use-hydrate";
import { GrilleProduits } from "@/components/accueil/GrilleProduits";

export function ListeFavoris() {
  const hydrate = useHydrate();
  const ids = useFavoris((s) => s.ids);
  const [produits, setProduits] = useState<ProduitCarte[] | null>(null);
  const cle = ids.join(",");
  useEffect(() => {
    if (!hydrate) return;
    produitsParIds(cle ? cle.split(",") : []).then(setProduits);
  }, [cle, hydrate]);

  if (!hydrate || produits === null) return null;
  if (!produits.length)
    return (
      <p className="rounded-m border border-dashed border-[#D6D2CA] p-10 text-center text-gris">
        Touchez le cœur d&apos;un article pour le retrouver ici. <Link href="/boutique" className="font-semibold text-encre underline underline-offset-4">Voir la boutique</Link>
      </p>
    );
  return <GrilleProduits produits={produits} />;
}
