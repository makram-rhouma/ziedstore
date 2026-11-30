"use client";
import Link from "next/link";
import { Check, Receipt } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { lireRecus, type Recu } from "@/lib/recus";
import { suivreCommande } from "@/actions/commande";
import { formatPrix } from "@/lib/format";

const ETAPES = [
  ["nouvelle", "Reçue"],
  ["confirmee", "Confirmée"],
  ["prete", "Préparée"],
  ["expediee", "Expédiée"],
  ["livree", "Livrée"],
] as const;
const LIBELLES: Record<string, string> = {
  nouvelle: "Reçue — nous allons vous appeler",
  injoignable: "Nous n'avons pas pu vous joindre, nous rappelons bientôt",
  confirmee: "Confirmée",
  prete: "Colis prêt",
  expediee: "Remise au livreur",
  livree: "Livrée",
  annulee: "Annulée",
  retournee: "Retournée",
};

export function FormSuivi({ numero = "" }: { numero?: string }) {
  const [res, setRes] = useState<Awaited<ReturnType<typeof suivreCommande>> | undefined>();
  const [enCours, demarrer] = useTransition();
  const [recus, setRecus] = useState<Recu[]>([]);
  const form = useRef<HTMLFormElement>(null);

  const suivre = (num: string, tel: string) => {
    if (form.current) {
      (form.current.elements.namedItem("numero") as HTMLInputElement).value = num;
      (form.current.elements.namedItem("tel") as HTMLInputElement).value = tel;
    }
    demarrer(async () => setRes(await suivreCommande(num, tel)));
  };

  // Commandes passées depuis cet appareil ; si le lien vient du reçu (?n=), on lance le suivi tout de suite
  useEffect(() => {
    const l = lireRecus();
    setRecus(l);
    const r = numero && l.find((x) => x.numero === numero);
    if (r) suivre(r.numero, r.client.telephone);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois au chargement
  }, []);

  const rang = (s: string) => (s === "injoignable" ? 0 : ETAPES.findIndex(([k]) => k === s));
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      {recus.length > 0 && (
        <section className="rounded-l bg-white p-6" aria-labelledby="mes-commandes">
          <h2 id="mes-commandes" className="mb-3 flex items-center gap-2 font-semibold"><Receipt className="size-5 text-or-sombre" /> Mes commandes sur cet appareil</h2>
          <ul className="divide-y divide-black/10">
            {recus.map((r) => (
              <li key={r.numero} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span><b className="font-titre tracking-widest">{r.numero}</b><span className="block text-gris">{new Date(r.date).toLocaleDateString("fr-TN")} · {formatPrix(r.total)}</span></span>
                <span className="flex gap-2">
                  <Link href={`/commande/merci?n=${encodeURIComponent(r.numero)}&t=${r.total}`} className="flex h-10 items-center rounded-[10px] border border-black/15 px-3 font-semibold">Reçu</Link>
                  <button type="button" onClick={() => suivre(r.numero, r.client.telephone)} className="h-10 rounded-[10px] bg-encre px-3 font-semibold text-white">Suivre</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <form
        ref={form}
        action={(fd) => demarrer(async () => setRes(await suivreCommande(String(fd.get("numero")), String(fd.get("tel")))))}
        className="grid gap-4 rounded-l bg-white p-6 sm:grid-cols-2"
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Numéro de commande
          <input name="numero" required defaultValue={numero} placeholder="ZS-1042" autoCapitalize="characters" className="h-12 rounded-[10px] border border-black/15 px-3.5 font-normal uppercase" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Téléphone
          <input name="tel" required autoFocus={!!numero} type="tel" inputMode="numeric" placeholder="22 123 456" className="h-12 rounded-[10px] border border-black/15 px-3.5 font-normal" />
        </label>
        <button disabled={enCours} className="h-12 rounded-[12px] bg-encre font-semibold text-white disabled:opacity-60 sm:col-span-2">
          {enCours ? "Recherche…" : "Suivre ma commande"}
        </button>
      </form>

      <div aria-live="polite">
        {res === null && <p className="rounded-l bg-white p-6 text-center text-promo">Aucune commande trouvée avec ce numéro et ce téléphone.</p>}
        {res && (
          <div className="flex flex-col gap-6 rounded-l bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-titre text-xl tracking-[0.15em]">{res.order_number}</p>
              <p className="text-sm text-gris">Passée le {new Date(res.created_at).toLocaleDateString("fr-TN")} · {formatPrix(Number(res.total))}</p>
            </div>
            <p className="text-lg font-semibold">{LIBELLES[res.status] ?? res.status}</p>
            {!["annulee", "retournee"].includes(res.status) && (
              <ol className="flex justify-between">
                {ETAPES.map(([k, l], i) => {
                  const fait = i <= rang(res.status);
                  return (
                    <li key={k} className="flex flex-1 flex-col items-center gap-2 text-center text-xs">
                      <span className={`grid size-9 place-items-center rounded-full border-2 ${fait ? "border-or bg-or text-encre" : "border-black/15 text-gris"}`}>{fait ? <Check className="size-4" /> : i + 1}</span>
                      <span className={fait ? "font-semibold" : "text-gris"}>{l}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            {res.tracking_number && <p className="text-sm">N° de suivi First Delivery : <b>{res.tracking_number}</b></p>}
          </div>
        )}
      </div>
    </div>
  );
}
