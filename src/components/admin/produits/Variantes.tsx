"use client";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { enregistrerVariantes } from "@/actions/admin-produits";
import { comparerTailles } from "@/lib/format";

type V = { id?: string; color_name: string; color_hex: string; size: string; stock: number; sku: string | null };
const TAILLES_VETEMENTS = ["XS", "S", "M", "L", "XL", "XXL"];
const POINTURES = ["38", "39", "40", "41", "42", "43", "44", "45"];

/** Grille couleur × taille avec stock éditable. Une case vide = variante inexistante. */
export function Variantes({ id, initiales }: { id: string; initiales: V[] }) {
  const router = useRouter();
  const [couleurs, setCouleurs] = useState(() => [...new Map(initiales.map((v) => [v.color_name, v.color_hex]))]);
  const [tailles, setTailles] = useState(() => [...new Set(initiales.map((v) => v.size))].sort(comparerTailles));
  const [stock, setStock] = useState(() => Object.fromEntries(initiales.map((v) => [`${v.color_name}|${v.size}`, String(v.stock)])));
  const [nouvelleCouleur, setNouvelleCouleur] = useState({ nom: "", hex: "#161618" });
  const [nouvelleTaille, setNouvelleTaille] = useState("");
  const [enCours, demarrer] = useTransition();

  const ajouterTaille = (t: string) => t.trim() && !tailles.includes(t.trim()) && setTailles((l) => [...l, t.trim().toUpperCase()]);
  const enregistrer = () =>
    demarrer(async () => {
      const liste: V[] = [];
      for (const [nom, hex] of couleurs)
        for (const t of tailles) {
          const s = stock[`${nom}|${t}`];
          if (s === undefined || s === "") continue;
          const ex = initiales.find((v) => v.color_name === nom && v.size === t);
          liste.push({ id: ex?.id, color_name: nom, color_hex: hex, size: t, stock: Math.max(0, Math.trunc(Number(s) || 0)), sku: ex?.sku ?? null });
        }
      const r = await enregistrerVariantes(id, liste);
      if (!r.ok) return void toast.error(r.message);
      toast.success(`${liste.length} variante(s) enregistrée(s)`);
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-muet">Couleur
          <input value={nouvelleCouleur.nom} onChange={(e) => setNouvelleCouleur((c) => ({ ...c, nom: e.target.value }))} placeholder="Noir" className="h-10 w-32 rounded-[8px] border border-ligne bg-noir-3 px-2 text-sm text-texte" />
        </label>
        <input type="color" aria-label="Teinte" value={nouvelleCouleur.hex} onChange={(e) => setNouvelleCouleur((c) => ({ ...c, hex: e.target.value }))} className="h-10 w-12 rounded-[8px] border border-ligne bg-noir-3" />
        <button type="button" onClick={() => { const n = nouvelleCouleur.nom.trim(); if (n && !couleurs.some(([c]) => c === n)) setCouleurs((l) => [...l, [n, nouvelleCouleur.hex]]); setNouvelleCouleur((c) => ({ ...c, nom: "" })); }}
          className="flex h-10 items-center gap-1 rounded-[8px] border border-ligne px-3 text-sm"><Plus className="size-4" /> Couleur</button>
        <span className="mx-2 h-8 w-px bg-ligne" />
        <label className="flex flex-col gap-1 text-xs text-muet">Taille
          <input value={nouvelleTaille} onChange={(e) => setNouvelleTaille(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouterTaille(nouvelleTaille); setNouvelleTaille(""); } }} placeholder="M" className="h-10 w-20 rounded-[8px] border border-ligne bg-noir-3 px-2 text-sm text-texte" />
        </label>
        <button type="button" onClick={() => { ajouterTaille(nouvelleTaille); setNouvelleTaille(""); }} className="flex h-10 items-center gap-1 rounded-[8px] border border-ligne px-3 text-sm"><Plus className="size-4" /> Taille</button>
        <button type="button" onClick={() => setTailles((l) => [...new Set([...l, ...TAILLES_VETEMENTS])])} className="h-10 rounded-[8px] px-3 text-xs text-or-clair">+ XS→XXL</button>
        <button type="button" onClick={() => setTailles((l) => [...new Set([...l, ...POINTURES])])} className="h-10 rounded-[8px] px-3 text-xs text-or-clair">+ 38→45</button>
      </div>

      {couleurs.length > 0 && tailles.length > 0 ? (
        <div className="overflow-x-auto rounded-m border border-ligne">
          <table className="text-sm">
            <thead className="bg-noir-2">
              <tr>
                <th className="p-2 text-left text-xs text-muet">Stock</th>
                {tailles.map((t) => (
                  <th key={t} className="p-2 text-center">
                    <span className="inline-flex items-center gap-1">{t}<button type="button" onClick={() => setTailles((l) => l.filter((x) => x !== t))} aria-label={`Retirer la taille ${t}`} className="text-muet hover:text-[#ff8a73]"><X className="size-3" /></button></span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {couleurs.map(([nom, hex]) => (
                <tr key={nom} className="border-t border-ligne">
                  <th scope="row" className="whitespace-nowrap p-2 text-left font-medium">
                    <span className="inline-flex items-center gap-2">
                      <input type="color" aria-label={`Teinte ${nom}`} value={hex} onChange={(e) => setCouleurs((l) => l.map(([c, h]) => [c, c === nom ? e.target.value : h]))} className="size-6 rounded-full border-0 bg-transparent" />
                      {nom}
                      <button type="button" onClick={() => setCouleurs((l) => l.filter(([c]) => c !== nom))} aria-label={`Retirer ${nom}`} className="text-muet hover:text-[#ff8a73]"><X className="size-3.5" /></button>
                    </span>
                  </th>
                  {tailles.map((t) => {
                    const k = `${nom}|${t}`;
                    const v = stock[k] ?? "";
                    return (
                      <td key={t} className="p-1.5">
                        <input inputMode="numeric" aria-label={`Stock ${nom} ${t}`} value={v} placeholder="—" onChange={(e) => setStock((s) => ({ ...s, [k]: e.target.value.replace(/\D/g, "").slice(0, 5) }))}
                          className={`h-10 w-16 rounded-[8px] border bg-noir-3 text-center ${v === "0" ? "border-promo/50 text-[#ff8a73]" : Number(v) > 0 && Number(v) <= 3 ? "border-amber-500/50 text-amber-300" : "border-ligne"}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muet">Ajoutez au moins une couleur et une taille.</p>
      )}
      <p className="text-xs text-muet">Case vide = combinaison inexistante · 0 = épuisée (taille barrée sur le site) · 1 à 3 = « Plus que X pièces ».</p>
      <button type="button" disabled={enCours} onClick={enregistrer} className="h-11 self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-40">Enregistrer les variantes</button>
    </div>
  );
}
