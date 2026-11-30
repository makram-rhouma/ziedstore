"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Zellige } from "@/components/decor/Zellige";

type B = { id: string; title: string | null; subtitle: string | null; badge: string | null; cta_label: string | null; cta_href: string | null; image_url: string | null };

/** Pop-up promo (bannière « popup » active) : une fois par session, après 5 s, jamais bloquante. */
export function Popup({ b }: { b: B }) {
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem(`zs-popup-${b.id}`)) return;
    const t = setTimeout(() => setOuvert(true), 5000);
    return () => clearTimeout(t);
  }, [b.id]);
  const fermer = () => { sessionStorage.setItem(`zs-popup-${b.id}`, "1"); setOuvert(false); };
  useEffect(() => {
    if (!ouvert) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  return (
    <AnimatePresence>
      {ouvert && (
        <div className="fixed inset-0 z-[65] grid place-items-center p-4">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={fermer} />
          <motion.div role="dialog" aria-modal="true" aria-label={b.title ?? "Offre"} initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
            className="grain relative grid w-full max-w-2xl overflow-hidden rounded-l border border-or/30 bg-noir sm:grid-cols-2">
            <Zellige opacite={0.07} />
            {b.image_url && <div className="relative h-48 sm:h-auto"><Image src={b.image_url} alt="" fill sizes="340px" className="object-cover" /></div>}
            <div className="relative flex flex-col gap-3 p-7">
              {b.badge && <p className="eyebrow">{b.badge}</p>}
              {b.title && <p className="text-or text-5xl font-extrabold leading-none">{b.title}</p>}
              {b.subtitle && <p className="text-[#CFCFD2]">{b.subtitle}</p>}
              {b.cta_label && <Link href={b.cta_href || "/boutique"} onClick={fermer} className="reflet mt-2 inline-flex h-12 items-center justify-center rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">{b.cta_label}</Link>}
            </div>
            <button type="button" autoFocus onClick={fermer} aria-label="Fermer" className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/50 text-white"><X className="size-5" /></button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
