"use client";
import { Check } from "lucide-react";
import { useState, useTransition } from "react";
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

  const rang = (s: string) => (s === "injoignable" ? 0 : ETAPES.findIndex(([k]) => k === s));
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <form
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
