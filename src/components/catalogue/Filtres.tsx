"use client";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Panneau } from "@/components/ui/Panneau";
import { formatPrix } from "@/lib/format";
import { TRIS, type Tri } from "@/lib/catalogue-constantes";

type Facettes = { tailles: string[]; couleurs: [string, string][]; prixMax: number };
type Cat = { slug: string; name: string };

/** Barre filtres + tri ; l'état vit dans l'URL (partageable, retour arrière). */
export function Filtres({ facettes, categories, total, categorieFixe }: { facettes: Facettes; categories: Cat[]; total: number; categorieFixe?: string }) {
  const router = useRouter();
  const chemin = usePathname();
  const sp = useSearchParams();
  const [ouvert, setOuvert] = useState(false);
  const [enCours, demarrer] = useTransition();
  const fermer = useCallback(() => setOuvert(false), []);

  const val = (k: string) => sp.get(k) ?? "";
  const liste = (k: string) => val(k).split(",").filter(Boolean);
  const maj = (changes: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    demarrer(() => router.replace(`${chemin}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };
  const basculer = (k: string, v: string) => {
    const l = liste(k);
    maj({ [k]: (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]).join(",") || null });
  };

  // Valeurs locales pendant le glissement, envoyées à l'URL au relâchement (évite une requête par pas)
  const [min, setMin] = useState(Number(val("min") || 0));
  const [max, setMax] = useState(Number(val("max") || facettes.prixMax));
  const validerPrix = () => maj({ min: min > 0 ? String(min) : null, max: max < facettes.prixMax ? String(max) : null });
  const nbActifs = ["genre", "tailles", "couleurs", "min", "max", "promo", "categorie"].filter((k) => sp.has(k)).length;
  const puce = (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-encre bg-encre text-white" : "border-[#D6D2CA] bg-white hover:border-encre"}`;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setOuvert(true)} className="flex min-h-11 items-center gap-2 rounded-full border border-encre px-5 text-sm font-semibold">
          <SlidersHorizontal className="size-4" /> Filtrer
          {nbActifs > 0 && <span className="grid size-5 place-items-center rounded-full bg-or text-[11px] text-encre">{nbActifs}</span>}
        </button>
        <p className={`text-sm text-gris transition-opacity ${enCours ? "opacity-40" : ""}`} aria-live="polite">
          {total} article{total > 1 ? "s" : ""}
        </p>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="hidden sm:inline">Trier par</span>
          <select value={val("tri") || "nouveautes"} onChange={(e) => maj({ tri: e.target.value === "nouveautes" ? null : e.target.value })}
            className="min-h-11 rounded-full border border-[#D6D2CA] bg-white px-4 font-medium">
            {(Object.keys(TRIS) as Tri[]).map((t) => <option key={t} value={t}>{TRIS[t]}</option>)}
          </select>
        </label>
      </div>

      <Panneau ouvert={ouvert} fermer={fermer} titre="Filtres" clair
        pied={
          <div className="flex gap-3">
            <button type="button" onClick={() => { setMin(0); setMax(facettes.prixMax); maj({ genre: null, tailles: null, couleurs: null, min: null, max: null, promo: null, categorie: null }); }}
              className="min-h-12 flex-1 rounded-[12px] border border-encre font-semibold">Effacer</button>
            <button type="button" onClick={fermer} className="min-h-12 flex-[2] rounded-[12px] bg-encre font-semibold text-white">
              Voir {total} article{total > 1 ? "s" : ""}
            </button>
          </div>
        }>
        <div className="flex flex-col gap-7">
          {!categorieFixe && categories.length > 0 && (
            <fieldset>
              <legend className="mb-3 font-semibold">Catégorie</legend>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button key={c.slug} type="button" aria-pressed={val("categorie") === c.slug} onClick={() => maj({ categorie: val("categorie") === c.slug ? null : c.slug })} className={puce(val("categorie") === c.slug)}>
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="mb-3 font-semibold">Genre</legend>
            <div className="flex flex-wrap gap-2">
              {[["homme", "Homme"], ["femme", "Femme"]].map(([v, l]) => (
                <button key={v} type="button" aria-pressed={val("genre") === v} onClick={() => maj({ genre: val("genre") === v ? null : v })} className={puce(val("genre") === v)}>{l}</button>
              ))}
            </div>
          </fieldset>
          {facettes.tailles.length > 0 && (
            <fieldset>
              <legend className="mb-3 font-semibold">Taille</legend>
              <div className="flex flex-wrap gap-2">
                {facettes.tailles.map((t) => (
                  <button key={t} type="button" aria-pressed={liste("tailles").includes(t)} onClick={() => basculer("tailles", t)} className={`${puce(liste("tailles").includes(t))} min-w-12`}>{t}</button>
                ))}
              </div>
            </fieldset>
          )}
          {facettes.couleurs.length > 0 && (
            <fieldset>
              <legend className="mb-3 font-semibold">Couleur</legend>
              <div className="flex flex-wrap gap-2">
                {facettes.couleurs.map(([nom, hex]) => {
                  const on = liste("couleurs").includes(nom);
                  return (
                    <button key={nom} type="button" aria-pressed={on} onClick={() => basculer("couleurs", nom)} className={`${puce(on)} flex items-center gap-2`}>
                      <span className="size-4 rounded-full border border-black/20" style={{ background: hex }} /> {nom}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="mb-3 font-semibold">Prix</legend>
            <p className="mb-3 text-sm text-gris">{formatPrix(min)} – {formatPrix(max)}</p>
            <div className="relative h-11">
              <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-[#DDD8CE]" />
              <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-or-grad" style={{ left: `${(min / facettes.prixMax) * 100}%`, right: `${100 - (max / facettes.prixMax) * 100}%` }} />
              {/* deux curseurs natifs superposés : accessibles au clavier */}
              <input type="range" aria-label="Prix minimum" min={0} max={facettes.prixMax} step={5} value={min}
                onChange={(e) => setMin(Math.min(Number(e.target.value), max - 5))} onPointerUp={validerPrix} onKeyUp={validerPrix}
                className="curseur-prix absolute inset-0 w-full" />
              <input type="range" aria-label="Prix maximum" min={0} max={facettes.prixMax} step={5} value={max}
                onChange={(e) => setMax(Math.max(Number(e.target.value), min + 5))} onPointerUp={validerPrix} onKeyUp={validerPrix}
                className="curseur-prix absolute inset-0 w-full" />
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center justify-between gap-3 font-semibold">
            Uniquement les promos
            <input type="checkbox" checked={val("promo") === "1"} onChange={(e) => maj({ promo: e.target.checked ? "1" : null })} className="size-5 accent-[#A97C2F]" />
          </label>
        </div>
      </Panneau>
    </>
  );
}
