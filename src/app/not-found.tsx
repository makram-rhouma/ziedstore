import Link from "next/link";
import { Zellige } from "@/components/decor/Zellige";

export default function PageIntrouvable() {
  return (
    <main className="grain relative grid min-h-dvh place-items-center overflow-hidden bg-noir px-6 text-center text-texte">
      <Zellige opacite={0.08} />
      <div className="relative flex flex-col items-center gap-4">
        <p className="font-script text-7xl text-or-clair">404</p>
        <h1 className="text-3xl font-extrabold uppercase tracking-tight">Page <span className="text-or">introuvable</span></h1>
        <p className="max-w-md text-muet">Cette page n&apos;existe pas ou a été déplacée. La collection, elle, vous attend.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-12 items-center rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">Retour à l&apos;accueil</Link>
          <Link href="/boutique" className="inline-flex h-12 items-center rounded-[12px] border border-or px-6 font-semibold text-or-clair">Voir la boutique</Link>
        </div>
      </div>
    </main>
  );
}
