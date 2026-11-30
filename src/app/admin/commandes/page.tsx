import type { Metadata } from "next";
import { getCommandes } from "@/lib/admin/commandes";
import { STATUTS } from "@/lib/admin/statuts";
import { GOUVERNORATS } from "@/lib/format";
import { EnTete } from "@/components/admin/EnTete";
import { TableCommandes } from "@/components/admin/commandes/TableCommandes";
import { TirerPourRafraichir } from "@/components/admin/TirerPourRafraichir";

export const metadata: Metadata = { title: "Commandes" };
type SP = { q?: string; statut?: string; gouv?: string; du?: string; au?: string };
const champ = "h-11 rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm";

export default async function Commandes({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const f = {
    q: sp.q?.slice(0, 40),
    statut: sp.statut && sp.statut in STATUTS ? sp.statut : undefined,
    gouv: (GOUVERNORATS as readonly string[]).includes(sp.gouv ?? "") ? sp.gouv : undefined,
    du: /^\d{4}-\d{2}-\d{2}$/.test(sp.du ?? "") ? sp.du : undefined,
    au: /^\d{4}-\d{2}-\d{2}$/.test(sp.au ?? "") ? sp.au : undefined,
  };
  const { commandes, total } = await getCommandes(f);

  return (
    <TirerPourRafraichir>
      <EnTete titre="Commandes" sous={`${total} commande${total > 1 ? "s" : ""}`} />
      {/* Filtres en GET : partageables, sans JS */}
      <form className="mx-4 mb-4 grid grid-cols-2 gap-2 lg:mx-8 lg:flex lg:flex-wrap">
        <label className="sr-only" htmlFor="q">Rechercher</label>
        <input id="q" name="q" defaultValue={f.q} placeholder="N°, nom, téléphone, suivi…" className={`${champ} col-span-2 lg:w-72`} />
        <select name="statut" defaultValue={f.statut ?? ""} aria-label="Statut" className={champ}>
          <option value="">Tous les statuts</option>
          {Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select name="gouv" defaultValue={f.gouv ?? ""} aria-label="Gouvernorat" className={champ}>
          <option value="">Tous les gouvernorats</option>
          {GOUVERNORATS.map((g) => <option key={g}>{g}</option>)}
        </select>
        <input type="date" name="du" defaultValue={f.du} aria-label="Du" className={champ} />
        <input type="date" name="au" defaultValue={f.au} aria-label="Au" className={champ} />
        <button className="h-11 rounded-[10px] bg-or-grad px-5 text-sm font-semibold text-[#1A1407]">Filtrer</button>
      </form>
      <TableCommandes commandes={commandes} />
    </TirerPourRafraichir>
  );
}
