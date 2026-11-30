"use client";
import { motion } from "motion/react";
import { Heart, Minus, Plus, Ruler, ShoppingBag } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Produit } from "@/lib/catalogue";
import { comparerTailles, formatPrix } from "@/lib/format";
import { usePanier } from "@/stores/panier";
import { useFavoris } from "@/stores/favoris";
import { useHydrate } from "@/lib/use-hydrate";
import { volVersPanier } from "@/lib/vol-panier";
import { Panneau } from "@/components/ui/Panneau";
import { Magnetique } from "@/components/motion/Magnetique";
import { Galerie } from "./Galerie";

export function FicheProduit({ p, seuilStock, guideTailles }: { p: Produit; seuilStock: number; guideTailles: React.ReactNode }) {
  const couleurs = useMemo(() => [...new Map(p.variants.map((v) => [v.color_name, v.color_hex]))], [p.variants]);
  const [couleur, setCouleur] = useState(couleurs.find(([c]) => p.variants.some((v) => v.color_name === c && v.stock > 0))?.[0] ?? couleurs[0]?.[0] ?? "");
  const [tailleId, setTailleId] = useState<string | null>(null);
  const [qte, setQte] = useState(1);
  const [guide, setGuide] = useState(false);
  const [erreur, setErreur] = useState(false);
  const ajouter = usePanier((s) => s.ajouter);
  const hydrate = useHydrate();
  const fav = useFavoris((s) => s.ids.includes(p.id)) && hydrate;
  const basculerFav = useFavoris((s) => s.basculer);
  const zoneImage = useRef<HTMLDivElement>(null);

  const images = useMemo(() => {
    const parCouleur = p.images.filter((im) => im.color_name === couleur).map((im) => im.url);
    const communes = p.images.filter((im) => !im.color_name).map((im) => im.url);
    return parCouleur.length ? [...parCouleur, ...communes] : p.images.map((im) => im.url);
  }, [p.images, couleur]);
  const tailles = p.variants.filter((v) => v.color_name === couleur).sort((a, b) => comparerTailles(a.size, b.size));
  const variante = tailles.find((v) => v.id === tailleId);
  const max = Math.min(variante?.stock ?? 20, 20);
  const remise = p.compare_at_price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;

  function ajouterAuPanier() {
    if (!variante) return setErreur(true);
    ajouter({ variantId: variante.id, productId: p.id, slug: p.slug, nom: p.name, image: images[0] ?? "/produits/hoodie-noir.svg", couleur, taille: variante.size, prix: p.price, quantite: qte });
    volVersPanier(zoneImage.current?.querySelector("[style*='produit-photo']") as HTMLElement | null);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <div ref={zoneImage}>
        <Galerie key={couleur} images={images} nom={p.name} modele3d={p.model_3d_url} spin={p.spin_images} />
      </div>

      <div className="flex flex-col gap-6">
        <div>
          {p.category && <p className="eyebrow !text-or-sombre">{p.category.name}</p>}
          <h1 className="mt-2 text-[clamp(28px,3.2vw,40px)] font-extrabold uppercase leading-tight tracking-tight">{p.name}</h1>
          <p className="mt-3 flex flex-wrap items-baseline gap-3 text-2xl font-bold">
            {formatPrix(p.price)}
            {p.compare_at_price && (
              <>
                <s className="text-base font-medium text-gris">{formatPrix(p.compare_at_price)}</s>
                <span className="rounded-[8px] bg-promo px-2 py-1 text-xs text-white">−{remise}%</span>
              </>
            )}
          </p>
          <p className="mt-1 text-sm text-gris">Paiement à la livraison · partout en Tunisie</p>
        </div>

        {couleurs.length > 0 && (
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Couleur : <span className="font-normal text-gris">{couleur}</span></legend>
            <div className="flex flex-wrap gap-2">
              {couleurs.map(([nom, hex]) => (
                <button key={nom} type="button" aria-pressed={nom === couleur} aria-label={nom} title={nom}
                  onClick={() => { setCouleur(nom); setTailleId(null); setQte(1); }}
                  className={`grid size-11 place-items-center rounded-full border-2 transition ${nom === couleur ? "border-or" : "border-transparent hover:border-[#D6D2CA]"}`}>
                  <span className="size-8 rounded-full border border-black/15" style={{ background: hex }} />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <div className="mb-3 flex items-center justify-between">
            <legend className="text-sm font-semibold">Taille</legend>
            <button type="button" onClick={() => setGuide(true)} className="flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
              <Ruler className="size-4" /> Guide des tailles
            </button>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Taille">
            {tailles.map((v) => {
              const on = v.id === tailleId;
              const epuise = v.stock <= 0;
              return (
                <button key={v.id} type="button" role="radio" aria-checked={on} disabled={epuise} aria-label={`${v.size}${epuise ? " (épuisée)" : ""}`}
                  onClick={() => { setTailleId(v.id); setQte(1); setErreur(false); }}
                  className={`relative h-12 min-w-14 rounded-[12px] border px-3 font-semibold transition ${on ? "border-encre bg-encre text-white" : "border-[#D6D2CA] bg-white hover:border-encre"} disabled:cursor-not-allowed disabled:bg-transparent disabled:text-gris/60 disabled:line-through`}>
                  {v.size}
                </button>
              );
            })}
          </div>
          <p className="mt-2 min-h-5 text-sm" aria-live="polite">
            {erreur && !variante && <span className="text-promo">Choisissez une taille.</span>}
            {variante && variante.stock <= seuilStock && <span className="font-semibold text-promo">Plus que {variante.stock} pièce{variante.stock > 1 ? "s" : ""} !</span>}
          </p>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-[52px] items-center rounded-[12px] border border-[#D6D2CA] bg-white">
            <button type="button" onClick={() => setQte((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center" aria-label="Diminuer la quantité"><Minus className="size-4" /></button>
            <output className="w-8 text-center font-semibold" aria-label="Quantité">{qte}</output>
            <button type="button" onClick={() => setQte((q) => Math.min(max, q + 1))} className="grid size-12 place-items-center" aria-label="Augmenter la quantité"><Plus className="size-4" /></button>
          </div>
          <div className="flex-1">
            <Magnetique force={0.15}>
              <button type="button" onClick={ajouterAuPanier} disabled={!tailles.some((v) => v.stock > 0)}
                className="reflet flex h-[52px] w-[min(100%,360px)] min-w-[220px] items-center justify-center gap-2.5 rounded-[12px] bg-encre px-7 font-semibold text-white transition hover:bg-black disabled:opacity-50">
                <ShoppingBag className="size-5" /> {tailles.some((v) => v.stock > 0) ? "Ajouter au panier" : "Épuisé dans cette couleur"}
              </button>
            </Magnetique>
          </div>
          <button type="button" onClick={() => basculerFav(p.id)} aria-pressed={fav} aria-label={fav ? "Retirer des favoris" : "Ajouter aux favoris"}
            className="grid size-[52px] place-items-center rounded-[12px] border border-[#D6D2CA] bg-white">
            <motion.span key={String(fav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 12 }}>
              <Heart className={`size-5 ${fav ? "fill-promo text-promo" : ""}`} />
            </motion.span>
          </button>
        </div>
      </div>

      <Panneau ouvert={guide} fermer={() => setGuide(false)} titre="Guide des tailles" clair>
        {guideTailles}
      </Panneau>
    </div>
  );
}
