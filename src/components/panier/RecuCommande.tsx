"use client";
import Image from "next/image";
import Link from "next/link";
import { Download, PackageSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrix, formatTel } from "@/lib/format";
import { trouverRecu, type Recu } from "@/lib/recus";

/** Reçu de commande (gardé sur l'appareil) : affichable, imprimable ou enregistrable en PDF via l'impression du navigateur. */
export function RecuCommande({ numero }: { numero: string }) {
  const [recu, setRecu] = useState<Recu | null | undefined>(undefined);
  useEffect(() => setRecu(trouverRecu(numero)), [numero]);
  if (recu === undefined) return null;
  // Reçu absent de cet appareil (ouvert ailleurs) : on propose simplement le suivi
  if (!recu)
    return (
      <Link href={`/suivi?n=${encodeURIComponent(numero)}`} className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">
        <PackageSearch className="size-5" /> Suivre ma commande
      </Link>
    );

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div id="recu" className="w-full max-w-md rounded-l bg-white p-6 text-left text-encre shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-4">
          <Image src="/logo/zied-store-logo-fond-blanc.svg" alt="Zied Store" width={590} height={536} className="h-14 w-auto" />
          <div className="text-right text-sm">
            <p className="font-titre text-lg font-bold tracking-widest">{recu.numero}</p>
            <p className="text-gris">{new Date(recu.date).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", hour12: false })}</p>
          </div>
        </div>
        <ul className="divide-y divide-black/10 py-2 text-sm">
          {recu.lignes.map((l, k) => (
            <li key={k} className="flex justify-between gap-3 py-2">
              <span><b>{l.nom}</b><span className="block text-gris">{l.couleur} · {l.taille} · ×{l.quantite}</span></span>
              <span className="font-semibold">{formatPrix(l.prix * l.quantite)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1 border-t border-black/10 pt-3 text-sm">
          <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrix(recu.sousTotal)}</dd></div>
          {recu.remise > 0 && <div className="flex justify-between"><dt>Remise {recu.promo}</dt><dd>−{formatPrix(recu.remise)}</dd></div>}
          <div className="flex justify-between"><dt>Livraison</dt><dd>{recu.livraison ? formatPrix(recu.livraison) : "Offerte"}</dd></div>
          <div className="mt-1 flex justify-between text-base font-bold"><dt>À payer à la livraison</dt><dd>{formatPrix(recu.total)}</dd></div>
        </dl>
        <div className="mt-4 rounded-m bg-creme p-3 text-sm">
          <p className="font-semibold">{recu.client.nom}</p>
          <p>{formatTel(recu.client.telephone)}</p>
          <p className="text-gris">{recu.client.adresse}, {recu.client.ville} — {recu.client.gouvernorat}</p>
        </div>
        <p className="mt-4 text-xs text-gris">
          Paiement en espèces à la livraison. Suivez votre commande sur zied-store.netlify.app/suivi avec ce numéro et votre téléphone.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <button type="button" onClick={() => window.print()} className="inline-flex h-12 items-center gap-2 rounded-[12px] border border-or px-6 font-semibold text-or-clair">
          <Download className="size-5" /> Enregistrer mon reçu (PDF)
        </button>
        <Link href={`/suivi?n=${encodeURIComponent(recu.numero)}`} className="inline-flex h-12 items-center gap-2 rounded-[12px] bg-or-grad px-6 font-semibold text-[#1A1407]">
          <PackageSearch className="size-5" /> Suivre ma commande
        </Link>
      </div>
      <p className="text-xs text-muet print:hidden">Votre reçu reste aussi disponible sur cet appareil, dans « Suivi de commande ».</p>
    </div>
  );
}
