"use client";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: Lenis | null = null;
    let raf = 0;
    // Démarré quand le navigateur est libre : ne retarde pas le premier affichage
    const demarrer = () => {
      lenis = new Lenis({ lerp: 0.12 });
      raf = requestAnimationFrame(function boucle(t) {
        lenis?.raf(t);
        raf = requestAnimationFrame(boucle);
      });
    };
    // Safari n'a pas requestIdleCallback : simple délai
    const idle = typeof requestIdleCallback === "function";
    const id = idle ? requestIdleCallback(demarrer, { timeout: 2000 }) : setTimeout(demarrer, 1200);
    return () => {
      if (idle) cancelIdleCallback(id as number);
      else clearTimeout(id);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
