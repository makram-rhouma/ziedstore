"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { ProduitCarte } from "@/lib/catalogue";
import { CarteProduit } from "@/components/produit/CarteProduit";

/** Grille de produits en cascade, avec filtres par catégorie (optionnels). */
export function GrilleProduits({ produits, filtres = false }: { produits: ProduitCarte[]; filtres?: boolean }) {
  const cats = [...new Map(produits.filter((p) => p.category).map((p) => [p.category!.slug, p.category!.name]))];
  const [filtre, setFiltre] = useState("tout");
  const liste = filtre === "tout" ? produits : produits.filter((p) => p.category?.slug === filtre);

  if (!produits.length)
    return <p className="rounded-m border border-dashed border-[#D6D2CA] p-10 text-center text-gris">Les premières pièces arrivent très bientôt.</p>;

  return (
    <>
      {filtres && cats.length > 1 && (
        <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:justify-center" role="tablist" aria-label="Filtrer par catégorie">
          {[["tout", "Tout"], ...cats].map(([slug, nom]) => (
            <button key={slug} role="tab" aria-selected={filtre === slug} onClick={() => setFiltre(slug)}
              className={`relative h-11 flex-none rounded-full border px-[18px] text-sm font-medium transition-colors ${filtre === slug ? "border-encre text-white" : "border-[#D6D2CA] bg-white text-encre hover:border-encre"}`}>
              {filtre === slug && <motion.span layoutId="filtre-actif" className="absolute inset-0 -z-0 rounded-full bg-encre" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{nom}</span>
            </button>
          ))}
        </div>
      )}
      <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
        <AnimatePresence mode="popLayout">
          {liste.map((p, k) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (k % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <CarteProduit p={p} priorite={k < 2} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
