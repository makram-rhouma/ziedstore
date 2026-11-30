"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// La transition attend que la nouvelle page soit rendue (changement de chemin).
let terminer: (() => void) | null = null;

/** À monter une fois dans le layout : termine la View Transition quand la route a changé. */
export function FinTransition() {
  const chemin = usePathname();
  useEffect(() => {
    terminer?.();
    terminer = null;
  }, [chemin]);
  return null;
}

/**
 * Navigation avec View Transitions API : l'élément `source` reçoit le nom « produit-photo »
 * et se transforme en grande photo de la fiche (même nom). Sans support : navigation normale.
 */
export function useNaviguerAvecTransition() {
  const router = useRouter();
  return (href: string, source: HTMLElement | null, e: React.MouseEvent) => {
    if (!("startViewTransition" in document) || e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (source) source.style.viewTransitionName = "produit-photo";
    document.startViewTransition(
      () =>
        new Promise<void>((ok) => {
          terminer = ok;
          setTimeout(ok, 1500); // filet de sécurité si la route ne change pas
          router.push(href);
        }),
    );
  };
}
