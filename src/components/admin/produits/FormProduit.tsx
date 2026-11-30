"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { enregistrerProduit, type DonneesProduit } from "@/actions/admin-produits";

const champ = "h-11 w-full rounded-[10px] border border-ligne bg-noir-3 px-3 text-texte";

/** Informations du produit (création puis édition). */
export function FormProduit({ id, initial, categories }: { id: string | null; initial: DonneesProduit; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [enCours, demarrer] = useTransition();
  const maj = <K extends keyof DonneesProduit>(k: K, v: DonneesProduit[K]) => setD((x) => ({ ...x, [k]: v }));

  return (
    <form
      action={() =>
        demarrer(async () => {
          const r = await enregistrerProduit(id, d);
          if (!r.ok) return void toast.error(r.message);
          toast.success(id ? "Produit enregistré" : "Produit créé — ajoutez maintenant photos et variantes");
          if (!id) router.replace(`/admin/produits/${r.id}`);
          else { setD((x) => ({ ...x, slug: r.slug })); router.refresh(); }
        })
      }
      className="grid gap-4 sm:grid-cols-2"
    >
      <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">Nom<input required value={d.name} onChange={(e) => maj("name", e.target.value)} className={champ} /></label>
      <label className="flex flex-col gap-1.5 text-sm">Slug (adresse)<input value={d.slug} onChange={(e) => maj("slug", e.target.value.toLowerCase())} placeholder="généré depuis le nom" className={champ} /></label>
      <label className="flex flex-col gap-1.5 text-sm">Catégorie
        <select value={d.category_id} onChange={(e) => maj("category_id", e.target.value)} className={champ}>
          <option value="">—</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">Prix (TND)<input required type="number" min={0} step="0.001" value={String(d.price)} onChange={(e) => maj("price", e.target.value)} className={champ} /></label>
      <label className="flex flex-col gap-1.5 text-sm">Prix barré (TND, facultatif)<input type="number" min={0} step="0.001" value={String(d.compare_at_price)} onChange={(e) => maj("compare_at_price", e.target.value)} className={champ} /></label>
      <label className="flex flex-col gap-1.5 text-sm">Genre
        <select value={d.gender} onChange={(e) => maj("gender", e.target.value as DonneesProduit["gender"])} className={champ}>
          <option value="">—</option><option value="homme">Homme</option><option value="femme">Femme</option><option value="unisexe">Unisexe</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">Poids (g, facultatif)<input type="number" min={0} value={String(d.weight_grams)} onChange={(e) => maj("weight_grams", e.target.value)} className={champ} /></label>
      <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">Description<textarea rows={4} value={d.description} onChange={(e) => maj("description", e.target.value)} className={`${champ} h-auto py-2`} /></label>
      <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">Composition & entretien<textarea rows={2} value={d.details} onChange={(e) => maj("details", e.target.value)} className={`${champ} h-auto py-2`} /></label>
      <div className="flex flex-wrap gap-6 sm:col-span-2">
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={d.is_published} onChange={(e) => maj("is_published", e.target.checked)} className="size-5 accent-[#D4A853]" /> Publié sur la boutique</label>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={d.is_featured} onChange={(e) => maj("is_featured", e.target.checked)} className="size-5 accent-[#D4A853]" /> Mis en avant</label>
      </div>
      <button disabled={enCours} className="h-11 rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50 sm:col-span-2 sm:justify-self-start">
        {id ? "Enregistrer" : "Créer le produit"}
      </button>
    </form>
  );
}
