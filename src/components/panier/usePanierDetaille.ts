"use client";
import { useEffect, useState } from "react";
import { rafraichirPanier, verifierPromo } from "@/actions/panier";
import { calculerTotaux } from "@/lib/totaux";
import { usePanier } from "@/stores/panier";
import { useHydrate } from "@/lib/use-hydrate";

export type Tarifs = { seuil: number; frais: number };

/** Lignes du panier avec prix/stock à jour, remise du code promo et totaux (affichage). */
export function usePanierDetaille({ seuil, frais }: Tarifs) {
  const hydrate = useHydrate();
  const lignesBrutes = usePanier((s) => s.lignes);
  const promo = usePanier((s) => s.promo);
  const [infos, setInfos] = useState<Awaited<ReturnType<typeof rafraichirPanier>>>({});
  const [remise, setRemise] = useState(0);
  const [msgPromo, setMsgPromo] = useState<string | null>(null);

  const cle = lignesBrutes.map((l) => l.variantId).join(",");
  useEffect(() => {
    if (!cle) return;
    rafraichirPanier(cle.split(",")).then(setInfos).catch(() => {});
  }, [cle]);

  const lignes = hydrate
    ? lignesBrutes.map((l) => {
        const i = infos[l.variantId];
        return { ...l, prix: i?.prix ?? l.prix, stock: i?.stock, indisponible: i ? !i.dispo || i.stock <= 0 : false };
      })
    : [];
  const sousTotal = lignes.reduce((n, l) => n + (l.indisponible ? 0 : l.prix * l.quantite), 0);

  useEffect(() => {
    if (!promo || !sousTotal) return;
    let actif = true;
    verifierPromo(promo, sousTotal).then((r) => {
      if (!actif) return;
      setRemise(r.ok ? r.remise : 0);
      setMsgPromo(r.ok ? null : r.message);
    });
    return () => {
      actif = false;
    };
  }, [promo, sousTotal]);

  const remiseActive = promo ? remise : 0;
  return { hydrate, lignes, sousTotal, promo, msgPromo, ...calculerTotaux(sousTotal, remiseActive, seuil, frais) };
}
