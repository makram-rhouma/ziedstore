import { STATUTS, type Statut } from "@/lib/admin/statuts";

export function Pastille({ statut }: { statut: string }) {
  const s = STATUTS[statut as Statut];
  return <span className={`inline-flex h-7 items-center rounded-full border px-3 text-xs font-semibold ${s?.couleur ?? ""}`}>{s?.label ?? statut}</span>;
}

