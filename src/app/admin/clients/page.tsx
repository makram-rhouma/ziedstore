import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/server";
import { formatPrix, formatTel } from "@/lib/format";
import { EnTete } from "@/components/admin/EnTete";
import { TirerPourRafraichir } from "@/components/admin/TirerPourRafraichir";

export const metadata: Metadata = { title: "Clients" };

/** Clients regroupés par téléphone (les commandes se font sans compte). */
export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string; risque?: string }> }) {
  const { q, risque } = await searchParams;
  const supabase = await requireAdmin();
  // shortcut: agrégation en JS sur les 5000 dernières commandes ; vue SQL si le volume grandit
  const { data } = await supabase.from("orders").select("customer_name, phone, governorate, status, total, created_at").order("created_at", { ascending: false }).limit(5000);

  const parTel = new Map<string, { nom: string; tel: string; gouv: string; n: number; livrees: number; annulees: number; retours: number; depense: number; derniere: string }>();
  for (const o of data ?? []) {
    const c = parTel.get(o.phone) ?? { nom: o.customer_name, tel: o.phone, gouv: o.governorate, n: 0, livrees: 0, annulees: 0, retours: 0, depense: 0, derniere: o.created_at };
    c.n++;
    if (o.status === "livree") { c.livrees++; c.depense += Number(o.total); }
    if (o.status === "annulee") c.annulees++;
    if (o.status === "retournee") c.retours++;
    parTel.set(o.phone, c);
  }
  const estRisque = (c: { annulees: number; retours: number; livrees: number }) => c.annulees + c.retours >= 2 && c.annulees + c.retours > c.livrees;
  const t = q?.toLowerCase().trim();
  const clients = [...parTel.values()]
    .filter((c) => !t || c.nom.toLowerCase().includes(t) || c.tel.includes(t.replace(/\D/g, "") || "§"))
    .filter((c) => risque !== "1" || estRisque(c))
    .sort((a, b) => b.depense - a.depense || b.n - a.n);

  return (
    <TirerPourRafraichir>
      <EnTete titre="Clients" sous={`${clients.length} client${clients.length > 1 ? "s" : ""}`} />
      <form className="mx-4 mb-4 flex flex-wrap gap-2 lg:mx-8">
        <input name="q" defaultValue={q} placeholder="Nom ou téléphone…" aria-label="Rechercher" className="h-11 w-full max-w-sm rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm" />
        <label className="flex h-11 items-center gap-2 text-sm text-muet"><input type="checkbox" name="risque" value="1" defaultChecked={risque === "1"} className="size-4 accent-[#D4A853]" /> À risque seulement</label>
        <button className="h-11 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">Filtrer</button>
      </form>
      <ul className="grid gap-2 px-4 lg:px-8">
        {clients.slice(0, 300).map((c, k) => (
          <li key={c.tel} style={{ animationDelay: `${Math.min(k, 15) * 30}ms` }} className="animate-[apparaitre_.35s_both]">
            <Link href={`/admin/commandes?q=${c.tel}`} className={`flex flex-wrap items-center gap-x-6 gap-y-1 rounded-m border p-3 text-sm transition hover:border-or/40 ${estRisque(c) ? "border-promo/40 bg-promo/[0.06]" : "border-ligne bg-noir-2"}`}>
              <span className="min-w-48 flex-1"><b>{c.nom}</b><span className="block text-muet">{formatTel(c.tel)} · {c.gouv}</span></span>
              <span>{c.n} commande{c.n > 1 ? "s" : ""}</span>
              <span className="text-muet">{c.livrees} livrée(s) · {c.annulees} annulée(s) · {c.retours} retour(s)</span>
              <b className="text-or-clair">{formatPrix(c.depense)}</b>
              {estRisque(c) && <span className="flex items-center gap-1 text-[#ff8a73]"><AlertTriangle className="size-4" /> À risque</span>}
            </Link>
          </li>
        ))}
        {!clients.length && <li className="rounded-m border border-dashed border-ligne p-10 text-center text-muet">Aucun client.</li>}
      </ul>
    </TirerPourRafraichir>
  );
}
