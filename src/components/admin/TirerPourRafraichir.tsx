"use client";
import { motion, useMotionValue, useTransform } from "motion/react";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

/** Tirer vers le bas en haut de page (tactile) pour recharger les données. */
export function TirerPourRafraichir({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const depart = useRef<number | null>(null);
  const y = useMotionValue(0);
  const rotation = useTransform(y, [0, 80], [0, 270]);
  const opacite = useTransform(y, [10, 60], [0, 1]);

  return (
    <div
      onTouchStart={(e) => (depart.current = scrollY <= 0 ? e.touches[0].clientY : null)}
      onTouchMove={(e) => {
        if (depart.current == null) return;
        y.set(Math.max(0, Math.min(100, (e.touches[0].clientY - depart.current) * 0.5)));
      }}
      onTouchEnd={() => {
        if (y.get() > 70) demarrer(() => router.refresh());
        depart.current = null;
        y.set(0);
      }}
    >
      <motion.div style={{ opacity: enCours ? 1 : opacite }} className="pointer-events-none flex h-0 justify-center overflow-visible lg:hidden" aria-hidden="true">
        <motion.span style={{ rotate: rotation, y }} className={`mt-2 grid size-9 place-items-center rounded-full bg-noir-3 text-or ${enCours ? "animate-spin" : ""}`}>
          <RefreshCw className="size-4" />
        </motion.span>
      </motion.div>
      {children}
    </div>
  );
}
