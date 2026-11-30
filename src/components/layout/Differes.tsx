"use client";
import dynamic from "next/dynamic";
import type { Tarifs } from "@/components/panier/usePanierDetaille";

// Composants non nécessaires au premier affichage : chargés après coup (JS initial plus léger).
const TiroirPanier = dynamic(() => import("@/components/panier/TiroirPanier").then((m) => m.TiroirPanier), { ssr: false });
const Toaster = dynamic(() => import("sonner").then((m) => m.Toaster), { ssr: false });
const Curseur = dynamic(() => import("@/components/motion/Curseur").then((m) => m.Curseur), { ssr: false });
const Popup = dynamic(() => import("./Popup").then((m) => m.Popup), { ssr: false });

type B = Parameters<typeof import("./Popup").Popup>[0]["b"];

export function Differes({ tarifs, popup }: { tarifs: Tarifs; popup: B | null }) {
  return (
    <>
      <TiroirPanier tarifs={tarifs} />
      <Toaster position="top-center" richColors theme="dark" toastOptions={{ style: { fontFamily: "var(--font-sans)" } }} />
      <Curseur />
      {popup && <Popup b={popup} />}
    </>
  );
}
