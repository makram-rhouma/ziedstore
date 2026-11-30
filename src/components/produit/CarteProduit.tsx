"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Heart, ShoppingBag, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { ProduitCarte } from "@/lib/catalogue";
import { comparerTailles, formatPrix } from "@/lib/format";
import { usePanier } from "@/stores/panier";
import { useFavoris } from "@/stores/favoris";
import { useHydrate } from "@/lib/use-hydrate";
import { volVersPanier } from "@/lib/vol-panier";
import { useNaviguerAvecTransition } from "@/lib/transition-vue";

const NOUVEAU_JOURS = 30;
const IMAGE_SECOURS = "/produits/hoodie-noir.svg";

/** Cœur favori : rebond + particules dorées. */
function Coeur({ id, nom }: { id: string; nom: string }) {
  const hydrate = useHydrate();
  const actif = useFavoris((s) => s.ids.includes(id)) && hydrate;
  const basculer = useFavoris((s) => s.basculer);
  const [salve, setSalve] = useState(0);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        if (basculer(id)) setSalve((n) => n + 1);
      }}
      aria-pressed={actif}
      aria-label={actif ? `Retirer ${nom} des favoris` : `Ajouter ${nom} aux favoris`}
      className="absolute right-2.5 top-2.5 z-10 grid size-11 place-items-center rounded-[12px] bg-white/90 shadow-sm backdrop-blur"
    >
      <motion.span key={salve} initial={salve ? { scale: 0.5 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 12 }}>
        <Heart className={`size-[18px] ${actif ? "fill-promo text-promo" : "text-encre"}`} />
      </motion.span>
      <AnimatePresence>
        {salve > 0 &&
          Array.from({ length: 8 }, (_, k) => {
            const angle = (k / 8) * Math.PI * 2;
            return (
              <motion.span
                key={`${salve}-${k}`}
                className="pointer-events-none absolute size-1.5 rounded-full bg-or"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(angle) * 22, y: Math.sin(angle) * 22, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            );
          })}
      </AnimatePresence>
    </button>
  );
}

export function CarteProduit({ p, priorite = false }: { p: ProduitCarte; priorite?: boolean }) {
  const couleurs = useMemo(() => {
    const vues = new Map<string, string>();
    p.variants.forEach((v) => vues.set(v.color_name, v.color_hex));
    return [...vues];
  }, [p.variants]);
  const [couleur, setCouleur] = useState(couleurs[0]?.[0] ?? "");
  const [choix, setChoix] = useState(false);
  const ajouter = usePanier((s) => s.ajouter);
  const visuel = useRef<HTMLDivElement>(null);
  const naviguer = useNaviguerAvecTransition();

  const images = p.images.filter((im) => !im.color_name || im.color_name === couleur);
  const img1 = images[0]?.url ?? p.images[0]?.url ?? IMAGE_SECOURS;
  const img2 = images[1]?.url;
  const tailles = p.variants.filter((v) => v.color_name === couleur).sort((a, b) => comparerTailles(a.size, b.size));
  const epuise = p.variants.every((v) => v.stock <= 0);
  const remise = p.compare_at_price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
  const nouveau = Date.now() - new Date(p.created_at).getTime() < NOUVEAU_JOURS * 864e5;

  // Tilt 3D léger au survol
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ombre = useTransform(ry, (v) => `${-v}px 18px 40px -20px rgba(0,0,0,.35)`);

  function choisirTaille(v: ProduitCarte["variants"][number]) {
    ajouter({ variantId: v.id, productId: p.id, slug: p.slug, nom: p.name, image: img1, couleur: v.color_name, taille: v.size, prix: p.price, quantite: 1 });
    volVersPanier(visuel.current);
    setChoix(false);
  }

  return (
    <article className="group flex flex-col gap-3" style={{ perspective: 900 }}>
      <motion.div
        ref={visuel}
        style={{ rotateX: rx, rotateY: ry, boxShadow: ombre }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 8);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
          setChoix(false);
        }}
        className="relative aspect-[4/5] overflow-hidden rounded-m bg-carte"
      >
        <Link href={`/produit/${p.slug}`} className="absolute inset-0" aria-label={p.name} onClick={(e) => naviguer(`/produit/${p.slug}`, visuel.current, e)}>
          <Image src={img1} alt={p.name} fill priority={priorite} unoptimized={img1.endsWith(".svg")} sizes="(min-width:1024px) 25vw, 50vw"
            className={`transition-[opacity,transform] duration-500 group-hover:scale-[1.04] ${img1.endsWith(".svg") ? "object-contain p-[11%]" : "object-cover"} ${img2 ? "group-hover:opacity-0" : ""}`} />
          {img2 && (
            <Image src={img2} alt="" fill unoptimized={img2.endsWith(".svg")} sizes="(min-width:1024px) 25vw, 50vw"
              className={`opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${img2.endsWith(".svg") ? "object-contain p-[11%]" : "object-cover"}`} />
          )}
        </Link>

        {(remise > 0 || nouveau || epuise) && (
          <span className={`absolute left-3 top-3 rounded-[8px] px-2.5 py-1.5 text-xs font-bold ${epuise ? "bg-gris text-white" : remise > 0 ? "bg-promo text-white" : "bg-encre text-or-clair"}`}>
            {epuise ? "Épuisé" : remise > 0 ? `−${remise}%` : "Nouveau"}
          </span>
        )}
        <Coeur id={p.id} nom={p.name} />

        {!epuise && (
          <div className="absolute inset-x-3 bottom-3 z-10">
            <AnimatePresence mode="wait" initial={false}>
              {choix ? (
                <motion.div key="tailles" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}
                  className="rounded-[12px] bg-encre/95 p-2 text-white backdrop-blur">
                  <div className="mb-1.5 flex items-center justify-between px-1 text-xs text-muet">
                    Choisir la taille
                    <button type="button" onClick={() => setChoix(false)} aria-label="Fermer" className="grid size-7 place-items-center"><X className="size-4" /></button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tailles.map((v) => (
                      <button key={v.id} type="button" disabled={v.stock <= 0} onClick={() => choisirTaille(v)}
                        className="h-9 min-w-11 rounded-[8px] border border-ligne px-2 text-sm font-semibold hover:border-or hover:text-or-clair disabled:text-gris disabled:line-through">
                        {v.size}
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.button key="ajouter" type="button" onClick={() => setChoix(true)}
                  className="reflet flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-encre text-sm font-semibold text-white transition-[opacity,transform] duration-300 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100">
                  <ShoppingBag className="size-4" /> Ajouter
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      <Link href={`/produit/${p.slug}`} className="text-[15px] font-semibold text-encre hover:text-or-sombre">{p.name}</Link>
      <p className="flex items-baseline gap-2.5 font-bold text-encre">
        {formatPrix(p.price)}
        {p.compare_at_price && <s className="text-[13px] font-medium text-gris">{formatPrix(p.compare_at_price)}</s>}
      </p>
      {couleurs.length > 1 && (
        <div className="-ml-1.5 flex" role="radiogroup" aria-label="Couleur">
          {couleurs.map(([nom, hex]) => (
            <button key={nom} type="button" role="radio" aria-checked={nom === couleur} aria-label={nom} title={nom} onClick={() => setCouleur(nom)}
              className="grid size-8 place-items-center">
              <span className={`size-3.5 rounded-full border border-black/15 ${nom === couleur ? "ring-2 ring-or ring-offset-2 ring-offset-creme" : ""}`} style={{ background: hex }} />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

export function CarteSquelette() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div className="skeleton aspect-[4/5] rounded-m" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-4 w-1/3 rounded" />
    </div>
  );
}
