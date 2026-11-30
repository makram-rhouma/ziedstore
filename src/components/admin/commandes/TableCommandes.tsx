"use client";
import Link from "next/link";
import { Download, PackageCheck, Printer, Truck, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { changerStatut } from "@/actions/admin-commandes";
import { formatPrix, formatTel } from "@/lib/format";
import type { Statut } from "@/lib/admin/statuts";
import { confettis } from "@/lib/confettis";
import { Pastille } from "./Pastille";

type Ligne = { id: string; order_number: string; customer_name: string; phone: string; governorate: string; city: string; total: number; status: string; tracking_number: string | null; created_at: string };

export function TableCommandes({ commandes }: { commandes: Ligne[] }) {
  const router = useRouter();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [enCours, demarrer] = useTransition();
  const ids = [...sel];
  const basculer = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const tout = sel.size === commandes.length && commandes.length > 0;

  const passer = (vers: Statut) =>
    demarrer(async () => {
      if ((vers === "retournee") && !confirm(`Marquer ${ids.length} commande(s) comme retournée(s) ? Le stock sera remis.`)) return;
      try {
        const r = await changerStatut(ids, vers);
        if (!r.ok) return void toast.error(r.message);
        if (vers === "livree") confettis();
        toast.success(`${r.modifiees} commande(s) mise(s) à jour${r.ignorees ? ` · ${r.ignorees} ignorée(s) (statut incompatible)` : ""}`);
        setSel(new Set());
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });

  const bordereaux = (format: "a6" | "a4") => {
    window.open(`/admin/pdf/bordereaux?format=${format}&ids=${ids.join(",")}`, "_blank", "noopener");
    // À l'impression, les commandes confirmées passent à « prête »
    const confirmees = commandes.filter((c) => sel.has(c.id) && c.status === "confirmee").map((c) => c.id);
    if (confirmees.length) demarrer(async () => { await changerStatut(confirmees, "prete"); router.refresh(); });
  };

  return (
    <>
      {sel.size > 0 && (
        <div className="verre sticky top-14 z-20 mx-4 mb-3 flex flex-wrap items-center gap-2 rounded-m p-2 lg:top-3 lg:mx-8">
          <span className="px-2 text-sm font-semibold">{sel.size} sélectionnée{sel.size > 1 ? "s" : ""}</span>
          <button type="button" onClick={() => bordereaux("a6")} className="flex h-10 items-center gap-1.5 rounded-[8px] bg-or-grad px-3 text-sm font-semibold text-[#1A1407]"><Printer className="size-4" /> Bordereaux A6</button>
          <button type="button" onClick={() => bordereaux("a4")} className="flex h-10 items-center gap-1.5 rounded-[8px] border border-or/50 px-3 text-sm text-or-clair"><Printer className="size-4" /> A4 ×4</button>
          <button type="button" disabled={enCours} onClick={() => passer("expediee")} className="flex h-10 items-center gap-1.5 rounded-[8px] border border-ligne px-3 text-sm"><Truck className="size-4" /> Expédiées</button>
          <button type="button" disabled={enCours} onClick={() => passer("livree")} className="flex h-10 items-center gap-1.5 rounded-[8px] bg-emerald-600 px-3 text-sm text-white"><PackageCheck className="size-4" /> Livrées</button>
          <button type="button" disabled={enCours} onClick={() => passer("retournee")} className="flex h-10 items-center gap-1.5 rounded-[8px] border border-promo/40 px-3 text-sm text-[#ff8a73]"><Undo2 className="size-4" /> Retournées</button>
          <a href={`/admin/export/first-delivery?ids=${ids.join(",")}`} className="flex h-10 items-center gap-1.5 rounded-[8px] border border-ligne px-3 text-sm"><Download className="size-4" /> Export CSV</a>
          <button type="button" onClick={() => setSel(new Set())} className="ml-auto h-10 px-3 text-sm text-muet">Désélectionner</button>
        </div>
      )}

      {/* Desktop : tableau */}
      <div className="mx-8 hidden overflow-hidden rounded-m border border-ligne lg:block">
        <table className="w-full text-sm">
          <thead className="bg-noir-2 text-left text-xs uppercase tracking-wider text-muet">
            <tr>
              <th className="w-10 p-3"><input type="checkbox" aria-label="Tout sélectionner" checked={tout} onChange={() => setSel(tout ? new Set() : new Set(commandes.map((c) => c.id)))} className="size-4 accent-[#D4A853]" /></th>
              <th className="p-3">Commande</th><th className="p-3">Client</th><th className="p-3">Ville</th><th className="p-3">Date</th><th className="p-3 text-right">Total</th><th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {commandes.map((c, k) => (
              <tr key={c.id} style={{ animationDelay: `${Math.min(k, 15) * 30}ms` }} className={`animate-[apparaitre_.35s_both] border-t border-ligne transition-colors hover:bg-white/[0.03] ${sel.has(c.id) ? "bg-or/[0.06]" : ""}`}>
                <td className="p-3"><input type="checkbox" aria-label={`Sélectionner ${c.order_number}`} checked={sel.has(c.id)} onChange={() => basculer(c.id)} className="size-4 accent-[#D4A853]" /></td>
                <td className="p-3"><Link href={`/admin/commandes/${c.id}`} className="font-titre font-semibold tracking-widest text-or-clair hover:underline">{c.order_number}</Link>{c.tracking_number && <p className="text-xs text-muet">Suivi {c.tracking_number}</p>}</td>
                <td className="p-3">{c.customer_name}<p className="text-xs text-muet">{formatTel(c.phone)}</p></td>
                <td className="p-3">{c.city}<p className="text-xs text-muet">{c.governorate}</p></td>
                <td className="p-3 text-muet">{new Date(c.created_at).toLocaleDateString("fr-TN", { day: "2-digit", month: "short" })}</td>
                <td className="p-3 text-right font-semibold">{formatPrix(Number(c.total))}</td>
                <td className="p-3"><Pastille statut={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile : cartes */}
      <ul className="flex flex-col gap-2 px-4 lg:hidden">
        {commandes.map((c, k) => (
          <li key={c.id} style={{ animationDelay: `${Math.min(k, 12) * 35}ms` }} className={`flex animate-[apparaitre_.35s_both] items-start gap-3 rounded-m border p-3 ${sel.has(c.id) ? "border-or/50 bg-or/[0.06]" : "border-ligne bg-noir-2"}`}>
            <input type="checkbox" aria-label={`Sélectionner ${c.order_number}`} checked={sel.has(c.id)} onChange={() => basculer(c.id)} className="mt-1 size-5 accent-[#D4A853]" />
            <Link href={`/admin/commandes/${c.id}`} className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-center justify-between gap-2"><b className="font-titre tracking-widest text-or-clair">{c.order_number}</b><Pastille statut={c.status} /></span>
              <span className="text-sm">{c.customer_name} · {c.governorate}</span>
              <span className="flex justify-between text-xs text-muet"><span>{new Date(c.created_at).toLocaleDateString("fr-TN")}</span><b className="text-texte">{formatPrix(Number(c.total))}</b></span>
            </Link>
          </li>
        ))}
      </ul>
      {!commandes.length && <p className="mx-4 rounded-m border border-dashed border-ligne p-10 text-center text-muet lg:mx-8">Aucune commande pour ces filtres.</p>}
    </>
  );
}
