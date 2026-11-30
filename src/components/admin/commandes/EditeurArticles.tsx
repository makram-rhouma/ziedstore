"use client";
import { Minus, Plus, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { chercherVariantes, modifierArticles } from "@/actions/admin-commandes";
import { formatPrix } from "@/lib/format";

type Ligne = { variant_id: string; nom: string; detail: string; quantite: number; prix: number };

/** Modifier articles, quantités et frais avant confirmation (stock et totaux recalculés en base). */
export function EditeurArticles({ id, lignes: initiales, frais: fraisInitial, modifiable }: { id: string; lignes: Ligne[]; frais: number; modifiable: boolean }) {
  const router = useRouter();
  const [edition, setEdition] = useState(false);
  const [lignes, setLignes] = useState(initiales);
  const [frais, setFrais] = useState<string>("");
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Awaited<ReturnType<typeof chercherVariantes>>>([]);
  const [enCours, demarrer] = useTransition();

  useEffect(() => {
    if (!edition) return;
    const t = setTimeout(() => chercherVariantes(q).then(setRes).catch(() => setRes([])), 250);
    return () => clearTimeout(t);
  }, [q, edition]);

  const changer = (vid: string, d: number) => setLignes((l) => l.map((x) => (x.variant_id === vid ? { ...x, quantite: Math.max(1, Math.min(50, x.quantite + d)) } : x)));
  const enregistrer = () =>
    demarrer(async () => {
      try {
        const r = await modifierArticles(id, lignes.map((l) => ({ variant_id: l.variant_id, quantity: l.quantite, unit_price: l.prix })), frais === "" ? null : Number(frais));
        if (!r.ok) return void toast.error(r.message);
        toast.success("Commande mise à jour");
        setEdition(false);
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });

  if (!edition)
    return (
      <div className="flex flex-col gap-3">
        <ul className="divide-y divide-ligne">
          {initiales.map((l) => (
            <li key={l.variant_id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span><b>{l.nom}</b> <span className="text-muet">· {l.detail} · ×{l.quantite}</span></span>
              <span className="font-semibold">{formatPrix(l.prix * l.quantite)}</span>
            </li>
          ))}
        </ul>
        {modifiable && <button type="button" onClick={() => { setLignes(initiales); setFrais(String(fraisInitial)); setEdition(true); }} className="self-start text-sm font-semibold text-or-clair underline-offset-4 hover:underline">Modifier les articles / frais</button>}
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {lignes.map((l) => (
          <li key={l.variant_id} className="flex flex-wrap items-center gap-2 rounded-[10px] bg-noir-3 p-2 text-sm">
            <span className="min-w-0 flex-1"><b>{l.nom}</b> <span className="text-muet">· {l.detail}</span></span>
            <div className="flex items-center rounded-[8px] border border-ligne">
              <button type="button" onClick={() => changer(l.variant_id, -1)} className="grid size-9 place-items-center" aria-label="Moins"><Minus className="size-3.5" /></button>
              <span className="w-6 text-center">{l.quantite}</span>
              <button type="button" onClick={() => changer(l.variant_id, 1)} className="grid size-9 place-items-center" aria-label="Plus"><Plus className="size-3.5" /></button>
            </div>
            <label className="flex items-center gap-1 text-muet">Prix
              <input type="number" min={0} step="0.5" value={l.prix} onChange={(e) => setLignes((x) => x.map((y) => (y.variant_id === l.variant_id ? { ...y, prix: Number(e.target.value) } : y)))}
                className="h-9 w-20 rounded-[8px] border border-ligne bg-noir px-2 text-texte" />
            </label>
            <button type="button" onClick={() => setLignes((x) => x.filter((y) => y.variant_id !== l.variant_id))} className="grid size-9 place-items-center text-[#ff8a73]" aria-label="Retirer"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muet" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ajouter un article (nom du produit)…" className="h-11 w-full rounded-[10px] border border-ligne bg-noir-3 pl-9 pr-3" />
        {res.length > 0 && (
          <ul className="absolute inset-x-0 top-12 z-10 max-h-56 overflow-y-auto rounded-[10px] border border-ligne bg-noir-2 p-1 shadow-xl">
            {res.map((v) => (
              <li key={v.id}>
                <button type="button" disabled={v.stock <= 0} onClick={() => { setLignes((l) => (l.some((x) => x.variant_id === v.id) ? l : [...l, { variant_id: v.id, nom: v.nom, detail: `${v.color_name} / ${v.size}`, quantite: 1, prix: v.prix }])); setQ(""); setRes([]); }}
                  className="flex w-full justify-between rounded-[8px] px-3 py-2 text-left text-sm hover:bg-white/5 disabled:opacity-40">
                  <span>{v.nom} · {v.color_name} / {v.size}</span><span className="text-muet">stock {v.stock}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-muet">Frais de livraison (TND)
        <input type="number" min={0} step="0.5" value={frais} onChange={(e) => setFrais(e.target.value)} className="h-10 w-24 rounded-[8px] border border-ligne bg-noir-3 px-2 text-texte" />
      </label>
      <div className="flex gap-2">
        <button type="button" disabled={enCours || !lignes.length} onClick={enregistrer} className="h-11 rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Enregistrer</button>
        <button type="button" onClick={() => setEdition(false)} className="h-11 rounded-[10px] border border-ligne px-5">Annuler</button>
      </div>
    </div>
  );
}
