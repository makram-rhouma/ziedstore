import type { Metadata } from "next";
import Link from "next/link";
import { PhoneCall, PackageCheck } from "lucide-react";
import { formatPrix } from "@/lib/format";
import { Zellige } from "@/components/decor/Zellige";
import { Reveal } from "@/components/motion/Reveal";
import { RecuCommande } from "@/components/panier/RecuCommande";

export const metadata: Metadata = { title: "Merci pour votre commande", robots: { index: false } };

export default async function Merci({ searchParams }: { searchParams: Promise<{ n?: string; t?: string }> }) {
  const { n, t } = await searchParams;
  const numero = n && /^ZS-\d+$/.test(n) ? n : null;
  const total = t && Number.isFinite(Number(t)) ? Number(t) : null;
  return (
    <section className="grain relative grid min-h-[75vh] place-items-center overflow-hidden px-4 py-16 text-center">
      <Zellige opacite={0.08} />
      <Reveal className="relative flex max-w-xl flex-col items-center gap-5">
        <span className="grid size-20 place-items-center rounded-full border border-or/40 bg-or/10"><PackageCheck className="size-10 text-or" /></span>
        <p className="font-script text-6xl text-or-clair">Yaatik saha !</p>
        <h1 className="text-3xl font-extrabold uppercase tracking-tight">Commande <span className="text-or">reçue</span></h1>
        {numero && <p className="rounded-full border border-or/40 px-5 py-2 font-titre text-lg tracking-[0.2em] text-or-clair">{numero}</p>}
        {total != null && <p className="text-muet">Total à payer à la livraison : <b className="text-white">{formatPrix(total)}</b></p>}
        <p className="flex items-center gap-2 text-lg"><PhoneCall className="size-5 text-or" aria-hidden="true" /> Notre équipe vous appelle très bientôt pour confirmer votre commande.</p>
        <p className="font-script text-4xl text-or-clair">Bsahtek !</p>
        <p className="text-sm text-muet">Gardez votre téléphone à portée de main. Votre numéro de commande et votre téléphone suffisent pour la suivre.</p>
        {numero && <RecuCommande numero={numero} />}
        <div className="mt-2 flex flex-wrap justify-center gap-3 print:hidden">
          {!numero && <Link href="/suivi" className="inline-flex h-12 items-center rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">Suivre ma commande</Link>}
          <Link href="/boutique" className="inline-flex h-12 items-center rounded-[12px] px-6 font-semibold text-or-clair underline-offset-4 hover:underline">Continuer mes achats</Link>
        </div>
      </Reveal>
    </section>
  );
}
