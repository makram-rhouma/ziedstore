"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Heart, Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { nbArticles, usePanier } from "@/stores/panier";
import { useHydrate } from "@/lib/use-hydrate";

const ONGLETS = [
  { href: "/", label: "Accueil", Icone: Home },
  { href: "/boutique", label: "Catégories", Icone: LayoutGrid },
  { href: "/compte/favoris", label: "Favoris", Icone: Heart },
  { href: "/panier", label: "Panier", Icone: ShoppingBag },
  { href: "/compte", label: "Profil", Icone: User },
];

/** Barre d'onglets du bas (mobile) avec indicateur doré qui glisse. */
export function TabBar() {
  const chemin = usePathname();
  const nb = usePanier(nbArticles);
  const hydrate = useHydrate();
  const actif = ONGLETS.findLast((o) => (o.href === "/" ? chemin === "/" : chemin.startsWith(o.href)))?.href;

  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#E2DED6] bg-white/95 px-1 pb-[max(10px,env(safe-area-inset-bottom))] pt-1.5 text-gris backdrop-blur lg:hidden">
      {ONGLETS.map(({ href, label, Icone }) => {
        const on = actif === href;
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-medium ${on ? "text-or-sombre" : ""}`}>
            {on && <motion.span layoutId="onglet-actif" className="absolute -top-1.5 h-[3px] w-8 rounded-full bg-or-grad" transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
            <span className="relative" {...(href === "/panier" ? { "data-cible-panier": "" } : {})}>
              <Icone className="size-[22px]" strokeWidth={on ? 2.2 : 1.7} />
              {href === "/panier" && hydrate && nb > 0 && (
                <span className="absolute -right-2.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white">{nb}</span>
              )}
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
