"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { Box, ChevronLeft, ChevronRight, Expand, RotateCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Spin360 } from "./Spin360";

const Viewer3D = dynamic(() => import("./Viewer3D").then((m) => m.Viewer3D), { ssr: false });

type Mode = "photos" | "3d" | "360";

export function Galerie({ images, nom, modele3d, spin }: { images: string[]; nom: string; modele3d: string | null; spin: string[] }) {
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<Mode>("photos");
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [plein, setPlein] = useState(false);
  const liste = images.length ? images : ["/produits/hoodie-noir.svg"];
  const n = liste.length;
  const actuelle = liste[Math.min(i, n - 1)];
  const aller = (k: number) => setI(((k % n) + n) % n);

  useEffect(() => {
    if (!plein) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPlein(false);
      if (e.key === "ArrowRight") setI((v) => (v + 1) % n);
      if (e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
    };
    addEventListener("keydown", touche);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", touche);
      document.documentElement.style.overflow = "";
    };
  }, [plein, n]);

  const onglets: [Mode, string, React.ReactNode][] = [
    ["photos", "Photos", null],
    ...(modele3d ? [["3d", "Voir en 3D", <Box key="b" className="size-4" />] as [Mode, string, React.ReactNode]] : []),
    ...(!modele3d && spin.length > 1 ? [["360", "Vue 360°", <RotateCw key="r" className="size-4" />] as [Mode, string, React.ReactNode]] : []),
  ];
  const svg = (src: string) => src.endsWith(".svg");

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-[100px]">
      {onglets.length > 1 && (
        <div className="flex gap-2" role="tablist" aria-label="Affichage">
          {onglets.map(([m, l, ic]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
              className={`relative flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${mode === m ? "text-[#1A1407]" : "border border-[#D6D2CA] text-encre"}`}>
              {mode === m && <motion.span layoutId="galerie-mode" className="absolute inset-0 rounded-full bg-or-grad" />}
              <span className="relative flex items-center gap-2">{ic}{l}</span>
            </button>
          ))}
        </div>
      )}

      <div className="relative aspect-[4/5] overflow-hidden rounded-l bg-carte" style={{ viewTransitionName: "produit-photo" }}>
        {mode === "3d" && modele3d && <Viewer3D src={modele3d} nom={nom} poster={svg(liste[0]) ? undefined : liste[0]} />}
        {mode === "360" && <Spin360 images={spin} nom={nom} />}
        {mode === "photos" && (
          <>
            <motion.div
              className="absolute inset-0 cursor-zoom-in touch-pan-y"
              drag={n > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => (info.offset.x < -50 ? aller(i + 1) : info.offset.x > 50 && aller(i - 1))}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onMouseLeave={() => setZoom(null)}
              onClick={() => setPlein(true)}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={actuelle} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <Image src={actuelle} alt={`${nom} — photo ${i + 1}`} fill priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw" unoptimized={svg(actuelle)} draggable={false}
                    className={`transition-transform duration-200 ${svg(actuelle) ? "object-contain p-[10%]" : "object-cover"}`}
                    style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
            <button type="button" onClick={() => setPlein(true)} className="absolute right-3 top-3 grid size-11 place-items-center rounded-[12px] bg-white/90 text-encre" aria-label="Plein écran">
              <Expand className="size-[18px]" />
            </button>
            {n > 1 && (
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 lg:hidden" aria-hidden="true">
                {liste.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-encre" : "w-1.5 bg-encre/30"}`} />)}
              </div>
            )}
          </>
        )}
      </div>

      {mode === "photos" && n > 1 && (
        <div className="hidden gap-3 lg:flex">
          {liste.map((src, k) => (
            <button key={src} type="button" onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} aria-current={k === i}
              className={`relative aspect-square w-20 overflow-hidden rounded-m bg-carte transition ${k === i ? "ring-2 ring-or" : "opacity-70 hover:opacity-100"}`}>
              <Image src={src} alt="" fill sizes="80px" unoptimized={svg(src)} className={svg(src) ? "object-contain p-2" : "object-cover"} />
            </button>
          ))}
        </div>
      )}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {plein && (
              <motion.div role="dialog" aria-modal="true" aria-label={`Photos de ${nom}`} className="fixed inset-0 z-[80] bg-noir" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div className="absolute inset-0" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
                  onDragEnd={(_, info) => (info.offset.x < -60 ? aller(i + 1) : info.offset.x > 60 && aller(i - 1))}>
                  <Image src={actuelle} alt={`${nom} — photo ${i + 1}`} fill sizes="100vw" unoptimized={svg(actuelle)} draggable={false} className="object-contain p-6" />
                </motion.div>
                <button type="button" autoFocus onClick={() => setPlein(false)} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/10 text-white" aria-label="Fermer">
                  <X className="size-6" />
                </button>
                {n > 1 && (
                  <>
                    <button type="button" onClick={() => aller(i - 1)} className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white" aria-label="Photo précédente"><ChevronLeft /></button>
                    <button type="button" onClick={() => aller(i + 1)} className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white" aria-label="Photo suivante"><ChevronRight /></button>
                    <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-sm text-muet">{i + 1} / {n}</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
