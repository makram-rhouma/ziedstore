import Image from "next/image";

// Page d'attente : remplacée par l'accueil CMS à l'étape suivante.
export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center p-8 text-center">
      <div className="flex flex-col items-center gap-6">
        <Image src="/logo/zied-store-logo-transparent.svg" alt="Zied Store" width={280} height={280} priority />
        <p className="eyebrow">Zied Store — Bientôt en ligne</p>
        <p className="font-script text-5xl text-or-clair">Marhba bik</p>
      </div>
    </main>
  );
}
