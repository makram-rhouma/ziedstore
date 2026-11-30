"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { nbArticles, usePanier } from "@/stores/panier";
import { useHydrate } from "@/lib/use-hydrate";
import { Zellige } from "@/components/decor/Zellige";
import { NAV } from "./liens";
import dynamic from "next/dynamic";

// Palette chargée seulement quand on l'ouvre (Ctrl+K reste écouté par le header)
const PaletteRecherche = dynamic(() => import("./PaletteRecherche").then((m) => m.PaletteRecherche), { ssr: false });

export function Header({ logo }: { logo: string }) {
  const chemin = usePathname();
  const [menu, setMenu] = useState(false);
  const [palette, setPalette] = useState(false);
  const hydrate = useHydrate();
  const nb = usePanier(nbArticles);
  const ouvrirPanier = usePanier((s) => s.setOuvert);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [menu]);

  const actif = (href: string) => (href === "/" ? chemin === "/" : href === "/boutique" ? chemin.startsWith("/boutique") || chemin.startsWith("/categorie") : chemin === href);

  return (
    <header className="sticky top-0 z-40 border-b border-ligne bg-noir/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-2 px-4 lg:h-[84px] lg:justify-start lg:gap-6 lg:px-7 xl:gap-9">
        <button onClick={() => setMenu(true)} className="grid size-11 place-items-center rounded-s hover:bg-noir-3 lg:hidden" aria-label="Ouvrir le menu">
          <Menu className="size-6" />
        </button>

        <Link href="/" className="flex-none" aria-label="Zied Store — accueil">
          <Image src={logo} alt="Zied Store" width={590} height={536} priority className="h-[50px] w-auto lg:h-[64px]" />
        </Link>

        <nav aria-label="Navigation principale" className="hidden gap-5 whitespace-nowrap text-[14px] font-medium text-[#D8D8DA] lg:flex xl:gap-7 xl:text-[15px]">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} className={`relative py-2 transition-colors hover:text-white ${actif(l.href) ? "text-or-clair" : ""}`}>
              {l.label}
              {actif(l.href) && <motion.span layoutId="nav-actif" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded bg-or-grad" />}
            </Link>
          ))}
        </nav>

        <button type="button" onClick={() => setPalette(true)} aria-label="Rechercher un produit (Ctrl+K)"
          className="ml-auto hidden h-11 max-w-[320px] flex-1 items-center rounded-full border border-ligne bg-noir-3 pl-[18px] pr-1 text-left text-sm text-muet transition-colors hover:border-or/50 xl:flex">
          <span className="flex-1">Rechercher un produit…</span>
          <kbd className="mr-2 rounded border border-ligne px-1.5 text-[11px]">Ctrl K</kbd>
          <span className="grid size-9 place-items-center rounded-full bg-or-grad text-[#1A1407]"><Search className="size-[18px]" /></span>
        </button>
        {palette && <PaletteRecherche ouvert={palette} setOuvert={setPalette} />}

        <div className="flex gap-1 lg:ml-auto xl:ml-0">
          <button type="button" onClick={() => setPalette(true)} className="hidden size-11 place-items-center rounded-s text-[#D8D8DA] hover:bg-noir-3 lg:grid xl:hidden" aria-label="Rechercher un produit">
            <Search className="size-[22px]" />
          </button>

          <Link href="/compte" className="hidden size-11 place-items-center rounded-s text-[#D8D8DA] hover:bg-noir-3 lg:grid" aria-label="Mon compte">
            <User className="size-[22px]" />
          </Link>
          <Link href="/compte/favoris" className="grid size-11 place-items-center rounded-s text-[#D8D8DA] hover:bg-noir-3" aria-label="Favoris">
            <Heart className="size-[22px]" />
          </Link>
          <button
            data-cible-panier
            onClick={() => ouvrirPanier(true)}
            className="relative grid size-11 place-items-center rounded-s text-[#D8D8DA] hover:bg-noir-3"
            aria-label={`Panier, ${hydrate ? nb : 0} article${hydrate && nb > 1 ? "s" : ""}`}
          >
            <ShoppingBag className="size-[22px]" />
            {hydrate && nb > 0 && (
              <motion.span
                key={nb}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 14 }}
                className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-promo px-1 text-[10px] font-bold text-white"
              >
                {nb}
              </motion.span>
            )}
          </button>
        </div>
      </div>

      {hydrate && createPortal(
      <AnimatePresence>
        {menu && (
          <>
            <motion.div className="fixed inset-0 z-50 h-dvh bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(86vw,360px)] flex-col overflow-hidden border-r border-ligne bg-noir-2"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <Zellige opacite={0.07} />
              <div className="relative flex items-center justify-between p-4">
                <span className="font-script text-3xl text-or-clair">Marhba bik</span>
                <button onClick={() => setMenu(false)} className="grid size-11 place-items-center rounded-s hover:bg-noir-3" aria-label="Fermer le menu" autoFocus>
                  <X className="size-6" />
                </button>
              </div>
              <form action="/recherche" role="search" className="relative mx-4 flex h-12 items-center rounded-full border border-ligne bg-noir-3 px-4">
                <Search className="size-[18px] text-muet" />
                <label htmlFor="q-m" className="sr-only">Rechercher</label>
                <input id="q-m" name="q" placeholder="Rechercher un produit…" className="ml-2 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muet" />
              </form>
              <nav className="relative mt-4 flex flex-col px-2" aria-label="Menu mobile">
                {[...NAV, { href: "/suivi", label: "Suivi de commande" }, { href: "/compte", label: "Mon compte" }].map((l, i) => (
                  <motion.div key={l.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                    <Link href={l.href} onClick={() => setMenu(false)} className="flex min-h-12 items-center rounded-s px-3 text-lg font-medium hover:bg-noir-3 hover:text-or-clair">
                      {l.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </header>
  );
}
