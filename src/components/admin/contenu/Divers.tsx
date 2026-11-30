"use client";
import { BadgePercent, Clock, Gift, HandCoins, Headphones, MapPin, PackageCheck, Plus, ShieldCheck, Sparkles, Trash2, Truck } from "lucide-react";
import { useState } from "react";
import { enregistrerAvantage, enregistrerPage, enregistrerParametres, supprimerContenu } from "@/actions/admin-contenu";
import { reordonner } from "@/actions/admin-catalogue";
import { Triable } from "@/components/admin/Triable";
import { Markdown } from "@/components/ui/Markdown";
import { ChampImage, champ, useAction } from "./Outils";

// Icônes proposées (noms lucide, rendus aussi côté boutique) : import ciblé pour garder la page légère
const ICONES = { truck: Truck, "hand-coins": HandCoins, headphones: Headphones, "package-check": PackageCheck, "shield-check": ShieldCheck, gift: Gift, sparkles: Sparkles, clock: Clock, "badge-percent": BadgePercent, "map-pin": MapPin };
const SUGGESTIONS = Object.keys(ICONES);

type F = { id: string; icon: string; title: string; subtitle: string | null; is_active: boolean };

export function Avantages({ initiaux }: { initiaux: F[] }) {
  const { agir } = useAction();
  const [liste, setListe] = useState(initiaux);
  const [n, setN] = useState({ icon: "truck", title: "", subtitle: "" });
  return (
    <div className="flex flex-col gap-3">
      <Triable items={liste} cle={(f) => f.id} className="flex flex-col gap-2" onChange={(l) => { setListe(l); agir(() => reordonner("features", l.map((f) => f.id)), "Ordre enregistré"); }}
        rendu={(f, poignee) => {
          const I = ICONES[f.icon as keyof typeof ICONES] ?? Sparkles;
          return (
            <div className="flex items-center gap-3 rounded-m border border-ligne bg-noir-2 p-2 text-sm">
              {poignee}<I className="size-5 text-or" />
              <span className="flex-1"><b>{f.title}</b> <span className="text-muet">{f.subtitle}</span></span>
              <label className="flex items-center gap-2 text-muet"><input type="checkbox" checked={f.is_active} onChange={(e) => agir(() => enregistrerAvantage(f.id, { icon: f.icon, title: f.title, subtitle: f.subtitle ?? "", is_active: e.target.checked }))} className="accent-[#D4A853]" /> Actif</label>
              <button type="button" onClick={() => confirm("Supprimer cet avantage ?") && agir(() => supprimerContenu("features", f.id), "Supprimé")} className="grid size-10 place-items-center text-[#ff8a73]" aria-label="Supprimer"><Trash2 className="size-4" /></button>
            </div>
          );
        }} />
      <form className="flex flex-wrap gap-2" action={() => agir(() => enregistrerAvantage(null, { ...n, is_active: true }), "Avantage ajouté", () => setN({ icon: "truck", title: "", subtitle: "" }))}>
        <select value={n.icon} onChange={(e) => setN({ ...n, icon: e.target.value })} aria-label="Icône" className={`${champ} w-40`}>{SUGGESTIONS.map((s) => <option key={s}>{s}</option>)}</select>
        <input required value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} placeholder="Livraison rapide" className={`${champ} w-48`} />
        <input value={n.subtitle} onChange={(e) => setN({ ...n, subtitle: e.target.value })} placeholder="Partout en Tunisie" className={`${champ} w-48`} />
        <button className="flex h-11 items-center gap-1 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]"><Plus className="size-4" /> Ajouter</button>
      </form>
    </div>
  );
}

const THEMES: [string, string][] = [["aucun", "Aucun"], ["ramadan", "Ramadan (croissant et lanternes)"], ["aid", "Aïd"], ["soldes", "Soldes"], ["rentree", "Rentrée"]];

/** Barre d'annonce, thème saisonnier, logo et favicon (store_settings). */
export function Identite({ s }: { s: { announcement: string | null; theme_event: string; logo_url: string | null; favicon_url: string | null } }) {
  const { agir, enCours } = useAction();
  const [d, setD] = useState({ announcement: s.announcement ?? "", theme_event: s.theme_event as "aucun", logo_url: s.logo_url ?? "", favicon_url: s.favicon_url ?? "" });
  return (
    <form className="grid gap-4 lg:grid-cols-2" action={() => agir(() => enregistrerParametres(d), "Enregistré — visible sur le site d'ici une minute")}>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">Barre d&apos;annonce<input value={d.announcement} maxLength={160} onChange={(e) => setD({ ...d, announcement: e.target.value })} className={champ} /></label>
        <div className="rounded-[10px] bg-black px-3 py-2.5 text-[13px] text-or-clair"><b>{d.announcement || "…"}</b></div>
        <label className="flex flex-col gap-1 text-sm">Thème saisonnier
          <select value={d.theme_event} onChange={(e) => setD({ ...d, theme_event: e.target.value as "aucun" })} className={champ}>{THEMES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
        <p className="text-xs text-muet">Le thème change le décor du hero, le préfixe de la barre d&apos;annonce et peut s&apos;accompagner d&apos;une bannière promo programmée.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <ChampImage label="Logo (header, footer)" valeur={d.logo_url} onChange={(u) => setD({ ...d, logo_url: u })} dossier="identite" ratio="aspect-square" />
        <ChampImage label="Favicon / icône" valeur={d.favicon_url} onChange={(u) => setD({ ...d, favicon_url: u })} dossier="identite" ratio="aspect-square" />
        <p className="col-span-2 text-xs text-muet">Laissez vide pour garder le logo d&apos;origine (SVG). Le logo envoyé est converti en WebP.</p>
      </div>
      <button disabled={enCours} className="h-11 justify-self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Publier</button>
    </form>
  );
}

type Page = { slug: string; title: string; content: string };

/** Éditeur Markdown avec barre d'outils et aperçu en direct. */
export function Pages({ pages }: { pages: Page[] }) {
  const { agir, enCours } = useAction();
  const [slug, setSlug] = useState(pages[0]?.slug ?? "");
  const page = pages.find((p) => p.slug === slug);
  const [titre, setTitre] = useState(page?.title ?? "");
  const [contenu, setContenu] = useState(page?.content ?? "");
  const choisir = (s: string) => { const p = pages.find((x) => x.slug === s); setSlug(s); setTitre(p?.title ?? ""); setContenu(p?.content ?? ""); };
  const inserer = (avant: string, apres = "") => setContenu((c) => `${c}${c && !c.endsWith("\n") ? "\n" : ""}${avant}${apres}`);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => <button key={p.slug} type="button" onClick={() => choisir(p.slug)} className={`h-10 rounded-full px-4 text-sm ${p.slug === slug ? "bg-or-grad text-[#1A1407]" : "border border-ligne"}`}>{p.title}</button>)}
      </div>
      <input value={titre} onChange={(e) => setTitre(e.target.value)} aria-label="Titre de la page" className={champ} />
      <div className="flex flex-wrap gap-1 text-xs">
        {[["## ", "Titre"], ["**gras**", "Gras"], ["- ", "Liste"], ["[texte](https://)", "Lien"], ["| Taille | Tour de poitrine |\n|---|---|\n| M | 96–100 cm |", "Tableau"]].map(([m, l]) => (
          <button key={l} type="button" onClick={() => inserer(m)} className="h-8 rounded-[6px] border border-ligne px-2.5">{l}</button>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <textarea value={contenu} onChange={(e) => setContenu(e.target.value)} rows={18} aria-label="Contenu (Markdown)" className={`${champ} h-auto py-3 font-mono text-[13px]`} />
        <div className="max-h-[480px] overflow-y-auto rounded-[10px] bg-creme p-5 text-encre">
          <h3 className="mb-3 text-xl font-bold">{titre}</h3>
          {contenu ? <Markdown>{contenu}</Markdown> : <p className="text-gris">Aperçu…</p>}
        </div>
      </div>
      <button type="button" disabled={enCours || !slug} onClick={() => agir(() => enregistrerPage(slug, titre, contenu), "Page publiée")} className="h-11 self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Publier la page</button>
    </div>
  );
}
