"use client";
import { FileText, Printer, ScanLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { changerStatut, definirSuivi } from "@/actions/admin-commandes";
import { STATUTS, TRANSITIONS, type Statut } from "@/lib/admin/statuts";
import { confettis } from "@/lib/confettis";

const LIBELLE_ACTION: Partial<Record<Statut, string>> = {
  prete: "Marquer prête", expediee: "Remise au livreur", confirmee: "Revenir à « confirmée »",
  livree: "Livrée et encaissée", retournee: "Retournée", annulee: "Annuler la commande",
};

export function ActionsStatut({ id, statut, suivi }: { id: string; statut: Statut; suivi: string | null }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const [numero, setNumero] = useState(suivi ?? "");

  const passer = (vers: Statut) => {
    if ((vers === "annulee" || vers === "retournee") && !confirm(`Confirmer : ${LIBELLE_ACTION[vers]} ? Le stock sera remis automatiquement.`)) return;
    demarrer(async () => {
      try {
        const r = await changerStatut([id], vers);
        if (!r.ok) return void toast.error(r.message);
        if (vers === "livree") confettis();
        toast.success(`Statut : ${STATUTS[vers].label}`);
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });
  };

  const imprimerBordereau = () => {
    window.open(`/admin/pdf/bordereaux?ids=${id}`, "_blank", "noopener");
    if (statut === "confirmee") passer("prete");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {["confirmee", "prete", "expediee", "livree", "retournee"].includes(statut) && (
          <button type="button" onClick={imprimerBordereau} className="flex h-11 items-center gap-2 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">
            <Printer className="size-4" /> Bordereau First Delivery
          </button>
        )}
        {statut !== "nouvelle" && statut !== "injoignable" && statut !== "annulee" && (
          <a href={`/admin/pdf/facture/${id}`} target="_blank" rel="noopener" className="flex h-11 items-center gap-2 rounded-[10px] border border-or/50 px-4 text-sm font-semibold text-or-clair">
            <FileText className="size-4" /> Facture PDF
          </a>
        )}
      </div>

      {(statut === "prete" || statut === "expediee") && (
        <form action={() => demarrer(async () => { const r = await definirSuivi(id, numero); if (r.ok) { toast.success("N° de suivi enregistré"); router.refresh(); } else toast.error(r.message); })}
          className="flex gap-2">
          <label htmlFor={`suivi-${id}`} className="sr-only">Numéro de suivi First Delivery</label>
          <div className="relative flex-1">
            <ScanLine className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muet" />
            {/* Une douchette code-barres tape le numéro puis « Entrée » : le formulaire se valide seul */}
            <input id={`suivi-${id}`} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="N° de suivi (saisie ou scan)"
              className="h-11 w-full rounded-[10px] border border-ligne bg-noir-3 pl-9 pr-3" />
          </div>
          <button disabled={enCours} className="h-11 rounded-[10px] border border-ligne px-4 text-sm font-semibold">OK</button>
        </form>
      )}

      {TRANSITIONS[statut].length > 0 && (
        <div className="flex flex-wrap gap-2">
          {TRANSITIONS[statut].map((v) => (
            <button key={v} type="button" disabled={enCours} onClick={() => passer(v)}
              className={`min-h-11 rounded-[10px] border px-4 text-sm font-semibold transition active:scale-[0.97] disabled:opacity-50 ${v === "annulee" || v === "retournee" ? "border-promo/40 text-[#ff8a73]" : v === "livree" ? "border-transparent bg-emerald-600 text-white" : "border-ligne"}`}>
              {LIBELLE_ACTION[v]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
