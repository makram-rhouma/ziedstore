"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { modifierLivraison } from "@/actions/admin-commandes";
import { GOUVERNORATS } from "@/lib/format";
import type { DetailCommande } from "@/lib/admin/commandes";

const champ = "h-11 w-full rounded-[10px] border border-ligne bg-noir-3 px-3 text-texte";

export function EditeurLivraison({ c }: { c: DetailCommande }) {
  const router = useRouter();
  const [edition, setEdition] = useState(false);
  const [enCours, demarrer] = useTransition();

  if (!edition)
    return (
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">{c.customer_name}</p>
        <p>{c.address}</p>
        <p>{[c.delegation, c.city].filter((v, i, a) => v && a.indexOf(v) === i).join(", ")} — <b>{c.governorate}</b></p>
        {c.email && <p className="text-muet">{c.email}</p>}
        {c.note && <p className="mt-2 rounded-[8px] bg-or/10 p-2 text-or-clair">Note client : {c.note}</p>}
        {c.internal_note && <p className="mt-1 rounded-[8px] bg-white/5 p-2 text-muet">Note interne : {c.internal_note}</p>}
        <p className="text-muet">Colis : {c.package_count}</p>
        <button type="button" onClick={() => setEdition(true)} className="mt-1 self-start text-sm font-semibold text-or-clair underline-offset-4 hover:underline">Modifier l&apos;adresse</button>
      </div>
    );

  return (
    <form
      action={(f) =>
        demarrer(async () => {
          try {
            const r = await modifierLivraison(c.id, Object.fromEntries(f) as never);
            if (!r.ok) return void toast.error(r.message);
            toast.success("Adresse enregistrée");
            setEdition(false);
            router.refresh();
          } catch {
            toast.error("Action refusée.");
          }
        })
      }
      className="grid gap-3 text-sm sm:grid-cols-2"
    >
      <label className="flex flex-col gap-1">Prénom<input name="first_name" defaultValue={c.first_name ?? ""} required className={champ} /></label>
      <label className="flex flex-col gap-1">Nom<input name="last_name" defaultValue={c.last_name ?? ""} required className={champ} /></label>
      <label className="flex flex-col gap-1">Téléphone<input name="phone" defaultValue={c.phone} required className={champ} /></label>
      <label className="flex flex-col gap-1">Téléphone 2<input name="phone2" defaultValue={c.phone2 ?? ""} className={champ} /></label>
      <label className="flex flex-col gap-1 sm:col-span-2">Adresse<input name="address" defaultValue={c.address} required className={champ} /></label>
      <label className="flex flex-col gap-1">Gouvernorat
        <select name="governorate" defaultValue={c.governorate} className={champ}>{GOUVERNORATS.map((g) => <option key={g}>{g}</option>)}</select>
      </label>
      <label className="flex flex-col gap-1">Ville<input name="city" defaultValue={c.city} required className={champ} /></label>
      <label className="flex flex-col gap-1">Délégation<input name="delegation" defaultValue={c.delegation ?? ""} className={champ} /></label>
      <label className="flex flex-col gap-1">Nombre de colis<input name="package_count" type="number" min={1} max={20} defaultValue={c.package_count} className={champ} /></label>
      <label className="flex flex-col gap-1 sm:col-span-2">Note interne<textarea name="internal_note" defaultValue={c.internal_note ?? ""} rows={2} className={`${champ} h-auto py-2`} /></label>
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={enCours} className="h-11 rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Enregistrer</button>
        <button type="button" onClick={() => setEdition(false)} className="h-11 rounded-[10px] border border-ligne px-5">Annuler</button>
      </div>
    </form>
  );
}
