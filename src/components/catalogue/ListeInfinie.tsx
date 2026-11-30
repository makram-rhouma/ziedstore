"use client";
import { useEffect, useRef, useState } from "react";
import { chargerPage } from "@/actions/catalogue";
import type { ProduitCarte } from "@/lib/catalogue";
import { PAR_PAGE } from "@/lib/catalogue-constantes";
import { GrilleProduits } from "@/components/accueil/GrilleProduits";
import { CarteSquelette } from "@/components/produit/CarteProduit";

/** Grille + chargement de la page suivante quand on approche du bas. Remontée (key) à chaque changement de filtres. */
export function ListeInfinie({ initiaux, total, params, categorie }: { initiaux: ProduitCarte[]; total: number; params: Record<string, string>; categorie?: string }) {
  const [produits, setProduits] = useState(initiaux);
  const [charge, setCharge] = useState(false);
  const sentinelle = useRef<HTMLDivElement>(null);
  const reste = produits.length < total;

  useEffect(() => {
    if (!reste || charge || !sentinelle.current) return;
    const obs = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      setCharge(true);
      try {
        const { produits: suite } = await chargerPage(params, categorie, Math.ceil(produits.length / PAR_PAGE));
        setProduits((p) => [...p, ...suite.filter((s) => !p.some((x) => x.id === s.id))]);
      } finally {
        setCharge(false);
      }
    }, { rootMargin: "600px" });
    obs.observe(sentinelle.current);
    return () => obs.disconnect();
  }, [reste, charge, produits.length, params, categorie]);

  if (!total) return <p className="rounded-m border border-dashed border-[#D6D2CA] p-10 text-center text-gris">Aucun article ne correspond à ces filtres.</p>;

  return (
    <>
      <GrilleProduits produits={produits} />
      {charge && (
        <div className="mt-7 grid grid-cols-2 gap-x-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5" role="status" aria-label="Chargement">
          {Array.from({ length: 4 }, (_, k) => <CarteSquelette key={k} />)}
        </div>
      )}
      <div ref={sentinelle} aria-hidden="true" />
      {!reste && produits.length > PAR_PAGE && <p className="mt-10 text-center text-sm text-gris">Vous avez tout vu ✦</p>}
    </>
  );
}
