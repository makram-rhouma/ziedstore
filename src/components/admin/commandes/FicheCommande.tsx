import { AlertTriangle, Clock, PhoneCall } from "lucide-react";
import type { DetailCommande } from "@/lib/admin/commandes";
import { STATUTS, MODIFIABLE, RESULTATS_APPEL, type Statut } from "@/lib/admin/statuts";
import { Pastille } from "./Pastille";
export { Pastille };
import { formatPrix } from "@/lib/format";
import { ActionsAppel } from "./ActionsAppel";
import { EditeurArticles } from "./EditeurArticles";
import { EditeurLivraison } from "./EditeurLivraison";
import { ActionsStatut } from "./ActionsStatut";

const date = (d: string) => new Date(d).toLocaleString("fr-TN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const Bloc = ({ titre, children }: { titre: string; children: React.ReactNode }) => (
  <section className="verre rounded-m p-4 sm:p-5">
    <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muet">{titre}</h2>
    {children}
  </section>
);

export function FicheCommande({ c, suivant }: { c: DetailCommande; suivant?: string }) {
  const statut = c.status as Statut;
  const aAppeler = statut === "nouvelle" || statut === "injoignable";
  const evenements = [
    ...c.historique.map((h) => ({ id: h.id, quand: h.created_at, texte: `Statut → ${STATUTS[h.status as Statut]?.label ?? h.status}`, appel: false })),
    ...c.appels.map((a) => ({ id: a.id, quand: a.created_at, texte: `Appel : ${RESULTATS_APPEL.find((r) => r.valeur === a.outcome)?.label ?? a.outcome}${a.note ? ` — « ${a.note} »` : ""}`, appel: true })),
  ].sort((a, b) => b.quand.localeCompare(a.quand));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-titre text-2xl tracking-[0.15em]">{c.order_number}</h2>
        <Pastille statut={c.status} />
        <span className="flex items-center gap-1.5 text-sm text-muet"><Clock className="size-4" /> {date(c.created_at)}</span>
        {c.call_attempts > 0 && <span className="flex items-center gap-1.5 text-sm text-muet"><PhoneCall className="size-4" /> {c.call_attempts} tentative{c.call_attempts > 1 ? "s" : ""}</span>}
      </div>

      {c.client.total > 0 && (
        <p className={`flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm ${c.client.risque ? "bg-promo/15 text-[#ff8a73]" : "bg-white/5 text-muet"}`}>
          {c.client.risque && <AlertTriangle className="size-4 flex-none" />}
          {c.client.risque ? "Client à risque — " : "Client connu — "}
          {c.client.total} autre{c.client.total > 1 ? "s" : ""} commande{c.client.total > 1 ? "s" : ""} : {c.client.livrees} livrée(s), {c.client.annulees} annulée(s), {c.client.retours} retour(s)
        </p>
      )}

      {aAppeler && (
        <Bloc titre="Appel de confirmation">
          <ActionsAppel id={c.id} numero={c.order_number} tel={c.phone} tel2={c.phone2} prenom={c.first_name ?? c.customer_name.split(" ")[0]} suivant={suivant} />
        </Bloc>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Bloc titre="Articles">
          <EditeurArticles
            id={c.id}
            modifiable={MODIFIABLE.includes(statut)}
            frais={Number(c.shipping_fee)}
            lignes={c.items.filter((i) => i.variant_id).map((i) => ({ variant_id: i.variant_id!, nom: i.product_name, detail: `${i.color_name ?? ""} / ${i.size ?? ""}`, quantite: i.quantity, prix: Number(i.unit_price) }))}
          />
          <dl className="mt-3 flex flex-col gap-1 border-t border-ligne pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muet">Sous-total</dt><dd>{formatPrix(Number(c.subtotal))}</dd></div>
            {Number(c.discount) > 0 && <div className="flex justify-between"><dt className="text-muet">Remise {c.promo_code}</dt><dd>−{formatPrix(Number(c.discount))}</dd></div>}
            <div className="flex justify-between"><dt className="text-muet">Livraison</dt><dd>{Number(c.shipping_fee) ? formatPrix(Number(c.shipping_fee)) : "Offerte"}</dd></div>
            <div className="mt-1 flex justify-between text-lg font-bold"><dt>À encaisser</dt><dd className="text-or-clair">{formatPrix(Number(c.total))}</dd></div>
          </dl>
        </Bloc>
        <Bloc titre="Livraison">
          <EditeurLivraison c={c} />
        </Bloc>
      </div>

      {!aAppeler && (
        <Bloc titre="Préparation & expédition">
          <ActionsStatut id={c.id} statut={statut} suivi={c.tracking_number} />
          {c.invoice_number && <p className="mt-3 text-sm text-muet">Facture {c.invoice_number}</p>}
        </Bloc>
      )}
      {aAppeler && (
        <div className="flex justify-end"><ActionsStatut id={c.id} statut={statut} suivi={c.tracking_number} /></div>
      )}

      <Bloc titre="Historique">
        <ol className="relative flex flex-col gap-3 border-l border-ligne pl-5">
          {evenements.map((e) => (
            <li key={e.id} className="relative text-sm">
              <span className={`absolute -left-[26px] top-1 size-2.5 rounded-full ${e.appel ? "bg-or" : "bg-muet"}`} />
              <p>{e.texte}</p>
              <p className="text-xs text-muet">{date(e.quand)}</p>
            </li>
          ))}
        </ol>
      </Bloc>
    </div>
  );
}
