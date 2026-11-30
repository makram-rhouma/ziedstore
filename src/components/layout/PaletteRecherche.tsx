"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { rechercheRapide } from "@/actions/catalogue";
import { formatPrix } from "@/lib/format";

type Res = Awaited<ReturnType<typeof rechercheRapide>>;

/** Palette de recherche instantanée (⌘K / Ctrl+K), avec aperçus. */
export function PaletteRecherche({ ouvert, setOuvert }: { ouvert: boolean; setOuvert: (o: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Res>([]);
  const [actif, setActif] = useState(0);
  const [enCours, demarrer] = useTransition();

  useEffect(() => {
    const raccourci = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOuvert(true);
      }
    };
    addEventListener("keydown", raccourci);
    return () => removeEventListener("keydown", raccourci);
  }, [setOuvert]);

  useEffect(() => {
    const t = setTimeout(() => demarrer(async () => {
      setRes(await rechercheRapide(q));
      setActif(0);
    }), 180);
    return () => clearTimeout(t);
  }, [q]);

  const aller = (href: string) => {
    setOuvert(false);
    setQ("");
    router.push(href);
  };
  const toutVoir = `/recherche?q=${encodeURIComponent(q.trim())}`;

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {ouvert && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]" onKeyDown={(e) => e.key === "Escape" && setOuvert(false)}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOuvert(false)} />
          <motion.div
            role="dialog" aria-modal="true" aria-label="Recherche"
            initial={{ opacity: 0, y: -16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="verre relative w-full max-w-xl overflow-hidden rounded-l shadow-2xl"
          >
            <form onSubmit={(e) => { e.preventDefault(); if (res[actif] && q) aller(`/produit/${res[actif].slug}`); else if (q.trim()) aller(toutVoir); }}
              className="flex items-center gap-3 border-b border-ligne px-5">
              <Search className={`size-5 text-or ${enCours ? "animate-pulse" : ""}`} aria-hidden="true" />
              <label htmlFor="palette-q" className="sr-only">Rechercher un produit</label>
              <input id="palette-q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hoodie, robe, sneakers…" autoComplete="off"
                role="combobox" aria-expanded={res.length > 0} aria-controls="palette-res" aria-activedescendant={res[actif] ? `res-${res[actif].id}` : undefined}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActif((a) => Math.min(a + 1, res.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => Math.max(a - 1, 0)); }
                }}
                className="h-16 min-w-0 flex-1 bg-transparent text-lg text-white outline-none placeholder:text-muet" />
              <kbd className="hidden rounded border border-ligne px-1.5 py-0.5 text-xs text-muet sm:block">Échap</kbd>
            </form>
            <ul id="palette-res" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
              {res.map((p, k) => (
                <li key={p.id} id={`res-${p.id}`} role="option" aria-selected={k === actif}>
                  <button type="button" onMouseEnter={() => setActif(k)} onClick={() => aller(`/produit/${p.slug}`)}
                    className={`flex w-full items-center gap-4 rounded-m p-2 text-left ${k === actif ? "bg-white/[0.06]" : ""}`}>
                    <span className="relative size-14 flex-none overflow-hidden rounded-s bg-carte">
                      <Image src={p.image} alt="" fill sizes="56px" unoptimized={p.image.endsWith(".svg")} className="object-contain p-1" />
                    </span>
                    <span className="flex-1 font-medium">{p.name}</span>
                    <span className="font-semibold text-or-clair">{formatPrix(p.price)}</span>
                  </button>
                </li>
              ))}
              {q.trim().length >= 2 && !enCours && res.length === 0 && <li className="p-6 text-center text-muet">Aucun article pour « {q} »</li>}
              {q.trim().length >= 2 && (
                <li>
                  <button type="button" onClick={() => aller(toutVoir)} className="flex w-full items-center justify-between rounded-m p-3 text-sm text-or-clair hover:bg-white/[0.06]">
                    Voir tous les résultats <ArrowRight className="size-4" />
                  </button>
                </li>
              )}
              {q.trim().length < 2 && <li className="p-6 text-center text-sm text-muet">Tapez au moins 2 lettres · <span className="font-script text-xl text-or-clair">Marhba bik</span></li>}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
