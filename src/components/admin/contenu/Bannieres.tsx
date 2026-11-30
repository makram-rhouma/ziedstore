"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { enregistrerBanniere, supprimerContenu, type DonneesBanniere } from "@/actions/admin-contenu";
import { ChampImage, champ, useAction } from "./Outils";

type B = { id: string; placement: string; title: string | null; subtitle: string | null; badge: string | null; cta_label: string | null; cta_href: string | null; image_url: string | null; starts_at: string | null; ends_at: string | null; is_active: boolean };
const PLACEMENTS: Record<string, string> = { promo_accueil: "Bannière promo (accueil)", haut_boutique: "Haut de la boutique", popup: "Pop-up", annonce: "Barre d'annonce" };
// Date ISO → valeur d'un champ datetime-local à l'heure de Tunis (UTC+1)
const local = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 3600e3).toISOString().slice(0, 16) : "");
const VIDE: DonneesBanniere = { placement: "promo_accueil", title: "", subtitle: "", badge: "", cta_label: "", cta_href: "", image_url: "", starts_at: "", ends_at: "", is_active: true };

function etat(b: B) {
  const n = Date.now();
  if (!b.is_active) return ["Inactive", "text-muet"];
  if (b.starts_at && new Date(b.starts_at).getTime() > n) return ["Programmée", "text-sky-300"];
  if (b.ends_at && new Date(b.ends_at).getTime() < n) return ["Terminée", "text-muet"];
  return ["En ligne", "text-emerald-300"];
}

export function Bannieres({ bannieres }: { bannieres: B[] }) {
  const { agir, enCours } = useAction();
  const [edition, setEdition] = useState<{ id: string | null; d: DonneesBanniere } | null>(null);
  const maj = (k: keyof DonneesBanniere, v: string | boolean) => setEdition((e) => e && { ...e, d: { ...e.d, [k]: v } });

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {bannieres.map((b) => {
          const [libelle, couleur] = etat(b);
          return (
            <li key={b.id} className="flex flex-wrap items-center gap-3 rounded-m border border-ligne bg-noir-2 p-3 text-sm">
              <span className="min-w-0 flex-1"><b>{b.title || "(sans titre)"}</b> <span className="text-muet">· {PLACEMENTS[b.placement]}</span></span>
              <span className={couleur}>{libelle}</span>
              <button type="button" onClick={() => setEdition({ id: b.id, d: { placement: b.placement as DonneesBanniere["placement"], title: b.title ?? "", subtitle: b.subtitle ?? "", badge: b.badge ?? "", cta_label: b.cta_label ?? "", cta_href: b.cta_href ?? "", image_url: b.image_url ?? "", starts_at: local(b.starts_at), ends_at: local(b.ends_at), is_active: b.is_active } })} className="grid size-10 place-items-center" aria-label="Modifier"><Pencil className="size-4" /></button>
              <button type="button" onClick={() => confirm("Supprimer cette bannière ?") && agir(() => supprimerContenu("banners", b.id), "Bannière supprimée")} className="grid size-10 place-items-center text-[#ff8a73]" aria-label="Supprimer"><Trash2 className="size-4" /></button>
            </li>
          );
        })}
      </ul>
      {!edition && <button type="button" onClick={() => setEdition({ id: null, d: VIDE })} className="flex h-11 items-center gap-2 self-start rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]"><Plus className="size-4" /> Nouvelle bannière / pop-up</button>}
      {edition && (
        <form className="grid gap-4 rounded-m border border-or/30 p-4 lg:grid-cols-2" action={() => agir(() => enregistrerBanniere(edition.id, edition.d), "Bannière enregistrée", () => setEdition(null))}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Emplacement
              <select value={edition.d.placement} onChange={(e) => maj("placement", e.target.value)} className={champ}>{Object.entries(PLACEMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <label className="flex flex-col gap-1 text-sm">Titre<input value={edition.d.title} onChange={(e) => maj("title", e.target.value)} placeholder="−50%" className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Badge<input value={edition.d.badge} onChange={(e) => maj("badge", e.target.value)} placeholder="Offre limitée" className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Sous-titre<input value={edition.d.subtitle} onChange={(e) => maj("subtitle", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Bouton<input value={edition.d.cta_label} onChange={(e) => maj("cta_label", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Lien<input value={edition.d.cta_href} onChange={(e) => maj("cta_href", e.target.value)} placeholder="/boutique?promo=1" className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Début (heure de Tunis)<input type="datetime-local" value={edition.d.starts_at} onChange={(e) => maj("starts_at", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Fin<input type="datetime-local" value={edition.d.ends_at} onChange={(e) => maj("ends_at", e.target.value)} className={champ} /></label>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={edition.d.is_active} onChange={(e) => maj("is_active", e.target.checked)} className="size-5 accent-[#D4A853]" /> Active</label>
          </div>
          <div className="flex flex-col gap-3">
            <ChampImage label="Image (1600×700 conseillé)" valeur={edition.d.image_url} onChange={(u) => maj("image_url", u)} dossier="bannieres" />
            <div className="rounded-m border border-ligne bg-noir p-5">
              <p className="mb-1 text-[10px] text-muet">Aperçu</p>
              {edition.d.badge && <p className="eyebrow !text-[10px]">{edition.d.badge}</p>}
              <p className="text-or text-4xl font-extrabold">{edition.d.title || "Titre"}</p>
              <p className="text-sm text-[#CFCFD2]">{edition.d.subtitle}</p>
              {edition.d.cta_label && <span className="mt-2 inline-flex h-8 items-center rounded-[8px] bg-or-grad px-3 text-xs font-semibold text-[#1A1407]">{edition.d.cta_label}</span>}
            </div>
            <div className="flex gap-2">
              <button disabled={enCours} className="h-11 rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Publier</button>
              <button type="button" onClick={() => setEdition(null)} className="h-11 rounded-[10px] border border-ligne px-5">Annuler</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
