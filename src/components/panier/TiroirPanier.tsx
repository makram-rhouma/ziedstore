"use client";
import { useCallback } from "react";
import { usePanier } from "@/stores/panier";
import { Panneau } from "@/components/ui/Panneau";
import { ContenuPanier } from "./ContenuPanier";
import type { Tarifs } from "./usePanierDetaille";

export function TiroirPanier({ tarifs }: { tarifs: Tarifs }) {
  const ouvert = usePanier((s) => s.ouvert);
  const setOuvert = usePanier((s) => s.setOuvert);
  const fermer = useCallback(() => setOuvert(false), [setOuvert]);
  return (
    <Panneau ouvert={ouvert} fermer={fermer} titre="Mon panier" clair droite>
      <ContenuPanier tarifs={tarifs} auClic={fermer} />
    </Panneau>
  );
}
