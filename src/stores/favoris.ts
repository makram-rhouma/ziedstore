"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// shortcut: favoris gardés dans le navigateur ; synchroniser avec la table wishlists une fois le compte client en place.
type Favoris = { ids: string[]; basculer: (id: string) => boolean };

export const useFavoris = create<Favoris>()(
  persist(
    (set, get) => ({
      ids: [],
      basculer: (id) => {
        const ajoute = !get().ids.includes(id);
        set({ ids: ajoute ? [...get().ids, id] : get().ids.filter((x) => x !== id) });
        return ajoute;
      },
    }),
    { name: "zs-favoris" },
  ),
);
