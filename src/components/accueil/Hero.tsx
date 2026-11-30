"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Database } from "@/types/database";
import { Zellige } from "@/components/decor/Zellige";
import { Magnetique } from "@/components/motion/Magnetique";
import { DecorSaisonnier } from "@/components/decor/DecorSaisonnier";

type Slide = Database["public"]["Tables"]["hero_slides"]["Row"];
const DUREE = 6500;

/** Titre révélé mot par mot (masque montant). */
function Mots({ texte, className = "", decalage = 0 }: { texte: string; className?: string; decalage?: number }) {
  return texte.split(" ").map((mot, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className={`inline-block ${className}`}
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.7, delay: decalage + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
      >
        {mot}&nbsp;
      </motion.span>
    </span>
  ));
}

export function Hero({ slides, theme = "aucun" }: { slides: Slide[]; theme?: string }) {
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const zone = useRef<HTMLElement>(null);
  const n = slides.length;
  const aller = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || pause) return;
    const t = setTimeout(() => aller(i + 1), DUREE);
    return () => clearTimeout(t);
  }, [i, n, pause, aller]);

  // Parallax souris (ressort) + scroll
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: zone, offset: ["start start", "end start"] });
  const yScroll = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const xImg = useTransform(sx, (v) => v * 24);
  const yImg = useTransform(sy, (v) => v * 16);
  const xFil = useTransform(sx, (v) => v * -40);

  if (n === 0) return null;
  const s = slides[i];
  const image = s.image_url || "/produits/hoodie-noir.svg";
  const estSvg = image.endsWith(".svg");
  const mobile = s.image_mobile_url || image;

  return (
    <section
      ref={zone}
      aria-roledescription="carrousel"
      aria-label="À la une"
      className="grain relative overflow-hidden border-b border-ligne [background:radial-gradient(900px_500px_at_75%_40%,#2A2112_0%,transparent_60%),#0B0B0C]"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
    >
      {!estSvg && (
        <AnimatePresence initial={false}>
          <motion.div key={image} className="absolute inset-0" style={{ x: xImg, y: yScroll }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <Image src={image} alt="" fill priority sizes="100vw" className="hidden scale-105 object-cover lg:block" />
            <Image src={mobile} alt="" fill priority sizes="100vw" className="scale-105 object-cover lg:hidden" />
          </motion.div>
        </AnimatePresence>
      )}
      {!estSvg && <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-noir via-noir/60 to-noir/10 lg:bg-gradient-to-r lg:from-noir lg:via-noir/70 lg:to-transparent" />}
      <Zellige opacite={0.06} />
      <DecorSaisonnier theme={theme} />
      {/* Rayons dorés fixes + faisceau qui balaie la scène */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 left-[58%] h-[900px] w-[3px] rotate-[32deg] bg-gradient-to-b from-transparent via-or-clair to-transparent opacity-70 blur-[1px]" />
        <div className="absolute -top-52 left-[62%] h-[900px] w-20 rotate-[32deg] bg-gradient-to-b from-transparent via-or-clair to-transparent opacity-10 blur-[18px]" />
        <div className="absolute -top-64 left-[88%] h-[900px] w-[3px] rotate-[32deg] bg-gradient-to-b from-transparent via-or-clair to-transparent opacity-40" />
        <div className="absolute -top-40 left-1/3 h-[1100px] w-40 bg-gradient-to-b from-transparent via-or-clair/25 to-transparent blur-2xl [animation:faisceau_7s_ease-in-out_infinite]" />
      </div>
      <motion.div aria-hidden="true" style={{ x: xFil }} className="pointer-events-none absolute -top-10 right-[4%]">
        <span className="block font-script text-[200px] leading-none text-white/[0.04] [animation:derive_14s_ease-in-out_infinite_alternate] lg:text-[340px]">Zied</span>
      </motion.div>

      <motion.div
        className="relative mx-auto grid min-h-[calc(100dvh-108px)] max-w-[1320px] items-center gap-6 px-4 pb-16 pt-8 lg:min-h-[600px] lg:grid-cols-[1.25fr_1fr] lg:px-7 lg:py-0"
        drag={n > 1 ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60) aller(i + 1);
          else if (info.offset.x > 60) aller(i - 1);
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div key={s.id} className="order-2 lg:order-1" exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}>
            {s.eyebrow && (
              <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                {s.eyebrow} — Collection Hiver
              </motion.p>
            )}
            <h1 className="mb-5 mt-4 text-[clamp(38px,4.6vw,66px)] font-extrabold uppercase leading-[0.98] tracking-tight">
              <Mots texte={s.title} />
              {s.highlight && (
                <>
                  <br />
                  <Mots texte={s.highlight} className="text-or" decalage={0.2} />
                </>
              )}
            </h1>
            {s.subtitle && (
              <motion.p className="mb-8 max-w-[460px] text-base leading-relaxed text-[#CFCFD2] lg:text-lg" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                {s.subtitle}
              </motion.p>
            )}
            <motion.div className="flex flex-wrap gap-3.5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
              <Magnetique>
                <Link href={s.cta_href || "/boutique"} className="reflet inline-flex h-[52px] items-center gap-2.5 rounded-[12px] bg-or-grad px-7 font-semibold text-[#1A1407] shadow-[0_10px_30px_-10px_rgba(212,168,83,.6)]">
                  {s.cta_label || "Découvrir la collection"} <ArrowRight className="size-[18px]" />
                </Link>
              </Magnetique>
              <Magnetique>
                <Link href="/boutique?promo=1" className="inline-flex h-[52px] items-center rounded-[12px] border border-or px-7 font-semibold text-or-clair transition-colors hover:bg-or/10">
                  Voir les promos
                </Link>
              </Magnetique>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <motion.div style={{ y: yScroll }} className={`relative order-1 flex items-end justify-center lg:order-2 lg:h-[520px] lg:pb-14 ${estSvg ? "h-[300px] pb-5" : "h-[38vh]"}`}>
          {estSvg && <div className="absolute bottom-[34px] h-[60px] w-[70%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(242,217,143,.45),transparent)]" />}
          {estSvg && <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={image}
              style={{ x: xImg, y: yImg }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-[min(380px,80%)]"
            >
              <Image src={image} alt="" fill priority sizes="(min-width:1024px) 380px, 70vw" unoptimized
                className="object-contain object-bottom drop-shadow-[0_40px_40px_rgba(0,0,0,.6)]" />
            </motion.div>
          </AnimatePresence>}
          <motion.p
            className="absolute right-0 top-4 -rotate-[10deg] font-script text-[38px] text-white lg:top-20 lg:text-[56px]"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            Be Unique
            <span className="ml-[30%] block h-0.5 w-[70%] bg-or-grad" />
          </motion.p>
        </motion.div>
      </motion.div>

      {n > 1 && (
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1" role="tablist" aria-label="Choisir une slide">
          {slides.map((sl, k) => (
            <button key={sl.id} role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} onClick={() => aller(k)} className="grid h-11 place-items-center px-1">
              <span className={`relative block h-2 overflow-hidden rounded-full bg-[#55555A] transition-[width] duration-300 ${k === i ? "w-7" : "w-2"}`}>
                {k === i && (
                  <motion.span key={`${i}-${pause}`} className="absolute inset-0 origin-left bg-or" initial={{ scaleX: pause ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: pause ? 0 : DUREE / 1000, ease: "linear" }} />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
