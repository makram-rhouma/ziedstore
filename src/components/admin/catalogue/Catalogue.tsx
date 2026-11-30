"use client";
import Image from "next/image";
import { Check, EyeOff, ImagePlus, Plus, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { basculerPromo, enregistrerCategorie, enregistrerPromo, modererAvis, reordonner, supprimerCategorie, supprimerPromo } from "@/actions/admin-catalogue";
import { televerserImage } from "@/lib/upload";
import { formatPrix } from "@/lib/format";
import { Triable } from "@/components/admin/Triable";

const champ = "h-10 rounded-[8px] border border-ligne bg-noir-3 px-2.5 text-sm text-texte";
type Res = { ok: boolean; message?: string };

function useAction() {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const agir = (f: () => Promise<Res>, succes?: string) =>
    demarrer(async () => {
      try {
        const r = await f();
        if (!r.ok) return void toast.error(r.message ?? "Échec");
        if (succes) toast.success(succes);
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });
  return { enCours, agir };
}

type Cat = { id: string; name: string; slug: string; image_url: string | null };

export function Categories({ initiales }: { initiales: Cat[] }) {
  const { agir } = useAction();
  const [cats, setCats] = useState(initiales);
  const [nouvelle, setNouvelle] = useState({ name: "", slug: "" });

  const image = async (c: Cat, f: File) => {
    try {
      const url = await televerserImage("media", "categories", f);
      agir(() => enregistrerCategorie(c.id, { name: c.name, slug: c.slug, image_url: url }), "Image mise à jour");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible.");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Triable items={cats} cle={(c) => c.id} className="flex flex-col gap-2"
        onChange={(l) => { setCats(l); agir(() => reordonner("categories", l.map((c) => c.id)), "Ordre enregistré"); }}
        rendu={(c, poignee) => (
          <div className="flex flex-wrap items-center gap-3 rounded-m border border-ligne bg-noir-2 p-2">
            {poignee}
            <label className="relative grid size-12 cursor-pointer place-items-center overflow-hidden rounded-[8px] bg-carte" title="Changer l'image">
              {c.image_url ? <Image src={c.image_url} alt="" fill sizes="48px" className="object-cover" /> : <ImagePlus className="size-5 text-gris" />}
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && image(c, e.target.files[0])} />
            </label>
            <input defaultValue={c.name} aria-label="Nom" className={`${champ} w-40`} onBlur={(e) => e.target.value !== c.name && agir(() => enregistrerCategorie(c.id, { name: e.target.value, slug: c.slug, image_url: c.image_url ?? "" }), "Catégorie renommée")} />
            <input defaultValue={c.slug} aria-label="Slug" className={`${champ} w-36 text-muet`} onBlur={(e) => e.target.value !== c.slug && agir(() => enregistrerCategorie(c.id, { name: c.name, slug: e.target.value, image_url: c.image_url ?? "" }), "Slug modifié")} />
            <button type="button" onClick={() => confirm(`Supprimer la catégorie « ${c.name} » ? Ses produits resteront, sans catégorie.`) && agir(() => supprimerCategorie(c.id), "Catégorie supprimée")}
              className="ml-auto grid size-10 place-items-center rounded-[8px] text-[#ff8a73]" aria-label={`Supprimer ${c.name}`}><Trash2 className="size-4" /></button>
          </div>
        )}
      />
      <form className="flex flex-wrap gap-2" action={() => { agir(() => enregistrerCategorie(null, { ...nouvelle, image_url: "" }), "Catégorie ajoutée"); setNouvelle({ name: "", slug: "" }); }}>
        <input required placeholder="Nouvelle catégorie" value={nouvelle.name} className={champ}
          onChange={(e) => setNouvelle({ name: e.target.value, slug: e.target.value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })} />
        <input required placeholder="slug" value={nouvelle.slug} onChange={(e) => setNouvelle((n) => ({ ...n, slug: e.target.value }))} className={`${champ} w-36`} />
        <button className="flex h-10 items-center gap-1 rounded-[8px] bg-or-grad px-3 text-sm font-semibold text-[#1A1407]"><Plus className="size-4" /> Ajouter</button>
      </form>
    </div>
  );
}

type Promo = { code: string; kind: string; value: number; min_order: number; is_active: boolean; expires_at: string | null };

export function Promos({ promos }: { promos: Promo[] }) {
  const { agir, enCours } = useAction();
  return (
    <div className="flex flex-col gap-4">
      <form className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end"
        action={(f) => agir(() => enregistrerPromo({ code: String(f.get("code")), kind: f.get("kind") as "percent", value: String(f.get("value")), min_order: String(f.get("min") || 0), expires_at: String(f.get("expire") ?? ""), is_active: true }), "Code promo enregistré")}>
        <input name="code" required placeholder="CODE" className={`${champ} col-span-2 uppercase sm:w-36`} />
        <select name="kind" className={champ}><option value="percent">%</option><option value="fixed">TND</option></select>
        <input name="value" required type="number" min={0.001} step="0.001" placeholder="Valeur" className={`${champ} sm:w-24`} />
        <input name="min" type="number" min={0} step="1" placeholder="Achat min." className={`${champ} sm:w-28`} />
        <input name="expire" type="date" aria-label="Expire le" className={champ} />
        <button disabled={enCours} className="col-span-2 flex h-10 items-center justify-center gap-1 rounded-[8px] bg-or-grad px-3 text-sm font-semibold text-[#1A1407]"><Plus className="size-4" /> Créer</button>
      </form>
      <ul className="flex flex-col gap-2">
        {promos.map((p) => (
          <li key={p.code} className="flex flex-wrap items-center gap-3 rounded-m border border-ligne bg-noir-2 p-3 text-sm">
            <b className="font-titre tracking-widest text-or-clair">{p.code}</b>
            <span>{p.kind === "percent" ? `−${Number(p.value)} %` : `−${formatPrix(Number(p.value))}`}</span>
            {Number(p.min_order) > 0 && <span className="text-muet">dès {formatPrix(Number(p.min_order))}</span>}
            {p.expires_at && <span className={new Date(p.expires_at) < new Date() ? "text-[#ff8a73]" : "text-muet"}>jusqu&apos;au {new Date(p.expires_at).toLocaleDateString("fr-TN")}</span>}
            <label className="ml-auto flex min-h-10 items-center gap-2 text-muet"><input type="checkbox" checked={p.is_active} onChange={(e) => agir(() => basculerPromo(p.code, e.target.checked))} className="size-4 accent-[#D4A853]" /> Actif</label>
            <button type="button" onClick={() => confirm(`Supprimer le code ${p.code} ?`) && agir(() => supprimerPromo(p.code), "Code supprimé")} className="grid size-10 place-items-center text-[#ff8a73]" aria-label={`Supprimer ${p.code}`}><Trash2 className="size-4" /></button>
          </li>
        ))}
        {!promos.length && <li className="text-sm text-muet">Aucun code promo.</li>}
      </ul>
    </div>
  );
}

type Avis = { id: string; author_name: string; rating: number; comment: string | null; is_approved: boolean; created_at: string; product: { name: string } | null };

export function Avis({ avis }: { avis: Avis[] }) {
  const { agir } = useAction();
  if (!avis.length) return <p className="text-sm text-muet">Aucun avis pour le moment.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {avis.map((a) => (
        <li key={a.id} className={`flex flex-wrap items-start gap-3 rounded-m border p-3 text-sm ${a.is_approved ? "border-ligne bg-noir-2" : "border-or/40 bg-or/[0.06]"}`}>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2"><b>{a.author_name}</b><span className="flex text-or">{Array.from({ length: a.rating }, (_, k) => <Star key={k} className="size-3.5 fill-current" />)}</span>{!a.is_approved && <span className="rounded-full bg-or/20 px-2 text-xs text-or-clair">En attente</span>}</p>
            <p className="text-muet">{a.product?.name} · {new Date(a.created_at).toLocaleDateString("fr-TN")}</p>
            {a.comment && <p className="mt-1">{a.comment}</p>}
          </div>
          <div className="flex gap-1">
            {a.is_approved
              ? <button type="button" onClick={() => agir(() => modererAvis(a.id, "masquer"), "Avis masqué")} className="flex h-10 items-center gap-1 rounded-[8px] border border-ligne px-3"><EyeOff className="size-4" /> Masquer</button>
              : <button type="button" onClick={() => agir(() => modererAvis(a.id, "approuver"), "Avis publié")} className="flex h-10 items-center gap-1 rounded-[8px] bg-emerald-600 px-3 text-white"><Check className="size-4" /> Publier</button>}
            <button type="button" onClick={() => confirm("Supprimer cet avis ?") && agir(() => modererAvis(a.id, "supprimer"), "Avis supprimé")} className="grid size-10 place-items-center text-[#ff8a73]" aria-label="Supprimer l'avis"><Trash2 className="size-4" /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}
