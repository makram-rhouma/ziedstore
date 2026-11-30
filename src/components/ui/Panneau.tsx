"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const ecouter = (cb: () => void) => {
  const m = matchMedia("(min-width: 1024px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useDesktop = () => useSyncExternalStore(ecouter, () => matchMedia("(min-width: 1024px)").matches, () => true);

/**
 * Tiroir à droite sur desktop, bottom sheet (glisser vers le bas pour fermer) sur mobile.
 * Focus piégé simplement : focus initial sur le panneau, Échap ferme, défilement bloqué.
 */
export function Panneau({ ouvert, fermer, titre, children, pied, clair = false, droite = false }: {
  ouvert: boolean; fermer: () => void; titre: string; children: React.ReactNode; pied?: React.ReactNode; clair?: boolean; droite?: boolean;
}) {
  const desktop = useDesktop() || droite; // droite : tiroir latéral même sur mobile
  const reduit = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const avant = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
      avant?.focus();
    };
  }, [ouvert, fermer]);

  if (typeof document === "undefined") return null;
  const cache = desktop ? { x: "100%" } : { y: "100%" };
  return createPortal(
    <AnimatePresence>
      {ouvert && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={fermer} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={titre}
            initial={cache}
            animate={{ x: 0, y: 0 }}
            exit={cache}
            transition={reduit ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 40 }}
            drag={desktop ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 120 || i.velocity.y > 600) && fermer()}
            className={`absolute flex flex-col outline-none ${clair ? "bg-creme text-encre" : "bg-noir-2 text-texte"} ${
              desktop ? "inset-y-0 right-0 w-[min(440px,100vw)] border-l border-ligne" : "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-l border-t border-ligne"
            }`}
          >
            {!desktop && <span className="mx-auto mt-2.5 h-1.5 w-10 flex-none rounded-full bg-gris/50" aria-hidden="true" />}
            <div className="flex flex-none items-center justify-between px-5 py-3">
              <h2 className="text-lg font-bold">{titre}</h2>
              <button type="button" onClick={fermer} className="grid size-11 place-items-center rounded-s hover:bg-black/10" aria-label="Fermer">
                <X className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5" data-lenis-prevent>{children}</div>
            {pied && <div className="flex-none border-t border-ligne/60 p-4 pb-[max(16px,env(safe-area-inset-bottom))]">{pied}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
