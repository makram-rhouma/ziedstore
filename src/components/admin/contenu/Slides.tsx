"use client";
import Image from "next/image";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { enregistrerSlide, supprimerContenu, type DonneesSlide } from "@/actions/admin-contenu";
import { reordonner } from "@/actions/admin-catalogue";
import { Triable } from "@/components/admin/Triable";
import { ChampImage, champ, useAction } from "./Outils";

type Slide = { id: string; eyebrow: string | null; title: string; highlight: string | null; subtitle: string | null; cta_label: string | null; cta_href: string | null; image_url: string | null; image_mobile_url: string | null; is_active: boolean };
const VIDE: DonneesSlide = { eyebrow: "Zied Store", title: "", highlight: "", subtitle: "", cta_label: "Découvrir la collection", cta_href: "/boutique", image_url: "", image_mobile_url: "", is_active: true };

/** Aperçu en direct, fidèle au hero de la boutique (en plus petit). */
function Apercu({ d }: { d: DonneesSlide }) {
  return (
    <div className="grain relative overflow-hidden rounded-m border border-ligne p-6 [background:radial-gradient(500px_260px_at_75%_40%,#2A2112_0%,transparent_60%),#0B0B0C]">
      {d.image_url && <Image src={d.image_url} alt="" fill sizes="600px" className="object-cover opacity-40" />}
      <div className="relative max-w-[70%]">
        {d.eyebrow && <p className="eyebrow !text-[10px]">{d.eyebrow} — Collection Hiver</p>}
        <p className="mt-2 text-2xl font-extrabold uppercase leading-none text-white">{d.title || "Titre"}<br /><span className="text-or">{d.highlight}</span></p>
        {d.subtitle && <p className="mt-2 text-xs text-[#CFCFD2]">{d.subtitle}</p>}
        {d.cta_label && <span className="mt-3 inline-flex h-8 items-center rounded-[8px] bg-or-grad px-3 text-xs font-semibold text-[#1A1407]">{d.cta_label}</span>}
      </div>
      <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-muet">Aperçu</span>
    </div>
  );
}

export function Slides({ initiales }: { initiales: Slide[] }) {
  const { agir, enCours } = useAction();
  const [slides, setSlides] = useState(initiales);
  const [edition, setEdition] = useState<{ id: string | null; d: DonneesSlide } | null>(null);
  const maj = (k: keyof DonneesSlide, v: string | boolean) => setEdition((e) => e && { ...e, d: { ...e.d, [k]: v } });
  const versDonnees = (s: Slide): DonneesSlide => ({ eyebrow: s.eyebrow ?? "", title: s.title, highlight: s.highlight ?? "", subtitle: s.subtitle ?? "", cta_label: s.cta_label ?? "", cta_href: s.cta_href ?? "", image_url: s.image_url ?? "", image_mobile_url: s.image_mobile_url ?? "", is_active: s.is_active });

  return (
    <div className="flex flex-col gap-4">
      <Triable items={slides} cle={(s) => s.id} className="flex flex-col gap-2"
        onChange={(l) => { setSlides(l); agir(() => reordonner("hero_slides", l.map((s) => s.id)), "Ordre des slides enregistré"); }}
        rendu={(s, poignee) => (
          <div className={`flex items-center gap-3 rounded-m border border-ligne bg-noir-2 p-2 ${s.is_active ? "" : "opacity-60"}`}>
            {poignee}
            <span className="relative h-12 w-20 flex-none overflow-hidden rounded-[8px] bg-noir-3">{s.image_url && <Image src={s.image_url} alt="" fill sizes="80px" className="object-cover" />}</span>
            <span className="min-w-0 flex-1 truncate text-sm"><b>{s.title}</b> <span className="text-or-clair">{s.highlight}</span></span>
            <button type="button" onClick={() => agir(() => enregistrerSlide(s.id, { ...versDonnees(s), is_active: !s.is_active }), s.is_active ? "Slide masquée" : "Slide activée")} className="grid size-10 place-items-center" aria-label={s.is_active ? "Masquer" : "Activer"}>{s.is_active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}</button>
            <button type="button" onClick={() => setEdition({ id: s.id, d: versDonnees(s) })} className="grid size-10 place-items-center" aria-label="Modifier"><Pencil className="size-4" /></button>
            <button type="button" onClick={() => confirm("Supprimer cette slide ?") && agir(() => supprimerContenu("hero_slides", s.id), "Slide supprimée")} className="grid size-10 place-items-center text-[#ff8a73]" aria-label="Supprimer"><Trash2 className="size-4" /></button>
          </div>
        )}
      />
      {!edition && <button type="button" onClick={() => setEdition({ id: null, d: VIDE })} className="flex h-11 items-center gap-2 self-start rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]"><Plus className="size-4" /> Nouvelle slide</button>}

      {edition && (
        <form className="grid gap-4 rounded-m border border-or/30 p-4 lg:grid-cols-2" action={() => agir(() => enregistrerSlide(edition.id, edition.d), "Slide enregistrée", () => setEdition(null))}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Titre<input required value={edition.d.title} onChange={(e) => maj("title", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Partie en or<input value={edition.d.highlight} onChange={(e) => maj("highlight", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Sur-titre<input value={edition.d.eyebrow} onChange={(e) => maj("eyebrow", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm">Texte du bouton<input value={edition.d.cta_label} onChange={(e) => maj("cta_label", e.target.value)} className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Lien du bouton<input value={edition.d.cta_href} onChange={(e) => maj("cta_href", e.target.value)} placeholder="/boutique" className={champ} /></label>
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">Sous-titre<textarea rows={2} value={edition.d.subtitle} onChange={(e) => maj("subtitle", e.target.value)} className={`${champ} h-auto py-2`} /></label>
            <ChampImage label="Image desktop (1920×1080)" valeur={edition.d.image_url} onChange={(u) => maj("image_url", u)} dossier="hero" />
            <ChampImage label="Image mobile (1080×1350)" valeur={edition.d.image_mobile_url} onChange={(u) => maj("image_mobile_url", u)} dossier="hero" ratio="aspect-[4/5] max-h-48" />
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={edition.d.is_active} onChange={(e) => maj("is_active", e.target.checked)} className="size-5 accent-[#D4A853]" /> Active</label>
          </div>
          <div className="flex flex-col gap-3">
            <Apercu d={edition.d} />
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
