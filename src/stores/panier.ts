"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LignePanier = {
  variantId: string;
  productId: string;
  slug: string;
  nom: string;
  image: string;
  couleur: string;
  taille: string;
  prix: number; // indicatif : create_order recalcule côté serveur
  quantite: number;
};

type Panier = {
  lignes: LignePanier[];
  ouvert: boolean;
  promo: string | null; // code saisi ; la remise est recalculée côté serveur
  setPromo: (code: string | null) => void;
  ajouter: (l: LignePanier) => void;
  changerQuantite: (variantId: string, quantite: number) => void;
  retirer: (variantId: string) => void;
  vider: () => void;
  setOuvert: (o: boolean) => void;
};

export const usePanier = create<Panier>()(
  persist(
    (set) => ({
      lignes: [],
      ouvert: false,
      promo: null,
      setPromo: (promo) => set({ promo }),
      ajouter: (l) => {
        set((s) => {
          const ex = s.lignes.find((x) => x.variantId === l.variantId);
          const lignes = ex
            ? s.lignes.map((x) => (x.variantId === l.variantId ? { ...x, quantite: Math.min(20, x.quantite + l.quantite) } : x))
            : [...s.lignes, l];
          return { lignes };
        });
        // le tiroir s'ouvre après le vol de la vignette vers l'icône du panier
        setTimeout(() => set({ ouvert: true }), 650);
      },
      changerQuantite: (variantId, quantite) =>
        set((s) => ({
          lignes: s.lignes.map((x) => (x.variantId === variantId ? { ...x, quantite: Math.max(1, Math.min(20, quantite)) } : x)),
        })),
      retirer: (variantId) => set((s) => ({ lignes: s.lignes.filter((x) => x.variantId !== variantId) })),
      vider: () => set({ lignes: [], promo: null }),
      setOuvert: (ouvert) => set({ ouvert }),
    }),
    { name: "zs-panier", partialize: (s) => ({ lignes: s.lignes, promo: s.promo }) },
  ),
);

export const nbArticles = (s: Panier) => s.lignes.reduce((n, l) => n + l.quantite, 0);
