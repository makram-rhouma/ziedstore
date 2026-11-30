"use client";
import Link from "next/link";

export default function Erreur({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-[70dvh] place-items-center bg-noir px-6 text-center text-texte">
      <div className="flex flex-col items-center gap-4">
        <p className="font-script text-5xl text-or-clair">Smahna</p>
        <h1 className="text-2xl font-extrabold uppercase">Un souci est survenu</h1>
        <p className="max-w-md text-muet">Réessayez dans un instant. Si le problème persiste, contactez-nous sur WhatsApp.</p>
        <div className="flex gap-3">
          <button type="button" onClick={reset} className="h-12 rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">Réessayer</button>
          <Link href="/" className="inline-flex h-12 items-center rounded-[12px] border border-or px-6 font-semibold text-or-clair">Accueil</Link>
        </div>
      </div>
    </main>
  );
}
