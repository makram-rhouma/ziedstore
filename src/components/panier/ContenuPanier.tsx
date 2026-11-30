"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { recommandations } from "@/actions/panier";
import { formatPrix } from "@/lib/format";
import { usePanier } from "@/stores/panier";
import { usePanierDetaille, type Tarifs } from "./usePanierDetaille";

/** Barre de progression vers la livraison offerte. */
export function ProgressionLivraison({ reste, seuil }: { reste: number; seuil: number }) {
  const pct = Math.min(100, ((seuil - reste) / seuil) * 100);
  return (
    <div className="rounded-m bg-black/[0.04] p-4">
      <p className="mb-2 flex items-center gap-2 text-sm">
        <Truck className="size-4 text-or-sombre" aria-hidden="true" />
        {reste > 0 ? <>Plus que <b>{formatPrix(reste)}</b> pour la livraison offerte</> : <b>Livraison offerte !</b>}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progression vers la livraison offerte">
        <motion.div className="h-full origin-left rounded-full bg-or-grad" initial={false} animate={{ scaleX: pct / 100 }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
      </div>
    </div>
  );
}

export function CodePromo({ msg }: { msg: string | null }) {
  const promo = usePanier((s) => s.promo);
  const setPromo = usePanier((s) => s.setPromo);
  const [saisie, setSaisie] = useState("");
  const appliquer = () => saisie.trim() && setPromo(saisie.trim().toUpperCase());
  if (promo)
    return (
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-2"><Tag className="size-4 text-or-sombre" /> Code <b>{promo}</b></span>
        <button type="button" onClick={() => setPromo(null)} className="min-h-11 px-2 font-semibold underline underline-offset-4">Retirer</button>
        {msg && <p className="w-full text-promo" role="alert">{msg}</p>}
      </div>
    );
  return (
    // pas de <form> : ce bloc vit aussi dans le formulaire de commande
    <div className="flex gap-2">
      <label htmlFor="code-promo" className="sr-only">Code promo</label>
      <input id="code-promo" value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder="Code promo" autoComplete="off"
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); appliquer(); } }}
        className="h-11 min-w-0 flex-1 rounded-[10px] border border-black/15 bg-white px-3 uppercase placeholder:normal-case" />
      <button type="button" onClick={appliquer} className="h-11 rounded-[10px] border border-encre px-4 text-sm font-semibold">Appliquer</button>
    </div>
  );
}

export function LignesTotaux({ d }: { d: ReturnType<typeof usePanierDetaille> }) {
  return (
    <dl className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrix(d.sousTotal)}</dd></div>
      {d.remise > 0 && <div className="flex justify-between text-ok"><dt>Remise ({d.promo})</dt><dd>−{formatPrix(d.remise)}</dd></div>}
      <div className="flex justify-between"><dt>Livraison</dt><dd>{d.livraison ? formatPrix(d.livraison) : "Offerte"}</dd></div>
      <div className="mt-1 flex justify-between border-t border-black/10 pt-3 text-base font-bold"><dt>À payer à la livraison</dt><dd>{formatPrix(d.total)}</dd></div>
    </dl>
  );
}

export function ContenuPanier({ tarifs, auClic }: { tarifs: Tarifs; auClic?: () => void }) {
  const d = usePanierDetaille(tarifs);
  const changer = usePanier((s) => s.changerQuantite);
  const retirer = usePanier((s) => s.retirer);
  const [recos, setRecos] = useState<Awaited<ReturnType<typeof recommandations>>>([]);
  const ids = d.lignes.map((l) => l.productId).join(",");

  useEffect(() => {
    recommandations(ids ? ids.split(",") : []).then(setRecos).catch(() => {});
  }, [ids]);

  if (!d.hydrate) return null;
  if (!d.lignes.length)
    return (
      <div className="flex flex-col items-center gap-4 py-14 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-or/10"><ShoppingBag className="size-9 text-or-sombre" /></span>
        <p className="text-lg font-semibold">Votre panier est vide</p>
        <p className="font-script text-3xl text-or-sombre">Marhba bik</p>
        <Link href="/boutique" onClick={auClic} className="mt-2 inline-flex h-12 items-center rounded-[12px] bg-encre px-6 font-semibold text-white">Découvrir la boutique</Link>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <ProgressionLivraison reste={d.resteAvantGratuit} seuil={tarifs.seuil} />
      <ul className="flex flex-col divide-y divide-black/10">
        <AnimatePresence initial={false}>
          {d.lignes.map((l) => (
            <motion.li key={l.variantId} layout exit={{ opacity: 0, x: 40 }} className="flex gap-3 py-4">
              <Link href={`/produit/${l.slug}`} onClick={auClic} className="relative size-24 flex-none overflow-hidden rounded-m bg-carte">
                <Image src={l.image} alt="" fill sizes="96px" unoptimized={l.image.endsWith(".svg")} className={l.image.endsWith(".svg") ? "object-contain p-2" : "object-cover"} />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex justify-between gap-2">
                  <Link href={`/produit/${l.slug}`} onClick={auClic} className="font-semibold leading-tight">{l.nom}</Link>
                  <button type="button" onClick={() => retirer(l.variantId)} className="-mr-2 -mt-2 grid size-11 flex-none place-items-center text-gris hover:text-promo" aria-label={`Retirer ${l.nom}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <p className="text-sm text-gris">{l.couleur} · {l.taille}</p>
                {l.indisponible ? (
                  <p className="text-sm font-semibold text-promo">Plus disponible</p>
                ) : (
                  l.stock != null && l.quantite > l.stock && <p className="text-sm font-semibold text-promo">Il n&apos;en reste que {l.stock}</p>
                )}
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex h-10 items-center rounded-[10px] border border-black/15">
                    <button type="button" onClick={() => changer(l.variantId, l.quantite - 1)} className="grid size-10 place-items-center" aria-label="Diminuer"><Minus className="size-3.5" /></button>
                    <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{l.quantite}</span>
                    <button type="button" onClick={() => changer(l.variantId, Math.min(l.quantite + 1, l.stock ?? 20))} className="grid size-10 place-items-center" aria-label="Augmenter"><Plus className="size-3.5" /></button>
                  </div>
                  <span className="font-bold">{formatPrix(l.prix * l.quantite)}</span>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <CodePromo msg={d.msgPromo} />
      <LignesTotaux d={d} />
      <Link href="/commande" onClick={auClic} className="reflet flex h-[52px] items-center justify-center rounded-[12px] bg-or-grad font-semibold text-[#1A1407] shadow-[0_10px_30px_-10px_rgba(212,168,83,.6)]">
        Commander · paiement à la livraison
      </Link>
      {recos.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-semibold">Complétez votre look</p>
          <div className="grid grid-cols-3 gap-2">
            {recos.map((r) => (
              <Link key={r.id} href={`/produit/${r.slug}`} onClick={auClic} className="flex flex-col gap-1 text-xs">
                <span className="relative aspect-square overflow-hidden rounded-s bg-carte">
                  <Image src={r.image} alt="" fill sizes="120px" unoptimized={r.image.endsWith(".svg")} className={r.image.endsWith(".svg") ? "object-contain p-2" : "object-cover"} />
                </span>
                <span className="line-clamp-1 font-medium">{r.name}</span>
                <span className="font-semibold">{formatPrix(r.price)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
