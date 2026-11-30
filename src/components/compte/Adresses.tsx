"use client";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ajouterAdresse, supprimerAdresse } from "@/actions/adresses";
import { GOUVERNORATS, formatTel } from "@/lib/format";

type A = { id: string; label: string | null; first_name: string; last_name: string; phone: string; address: string; city: string | null; governorate: string };
const champ = "h-11 w-full rounded-[10px] border border-black/15 bg-white px-3";

export function Adresses({ adresses }: { adresses: A[] }) {
  const router = useRouter();
  const [ajout, setAjout] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  return (
    <div className="flex flex-col gap-3">
      {adresses.map((a) => (
        <div key={a.id} className="flex items-start gap-3 rounded-m border border-black/10 p-3 text-sm">
          <MapPin className="mt-0.5 size-4 flex-none text-or-sombre" />
          <p className="flex-1"><b>{a.label || `${a.first_name} ${a.last_name}`}</b><br />{a.address}, {a.city} — {a.governorate}<br /><span className="text-gris">{formatTel(a.phone)}</span></p>
          <button type="button" aria-label="Supprimer l'adresse" onClick={() => demarrer(async () => { await supprimerAdresse(a.id); router.refresh(); })} className="grid size-10 place-items-center text-gris hover:text-promo"><Trash2 className="size-4" /></button>
        </div>
      ))}
      {!ajout ? (
        <button type="button" onClick={() => setAjout(true)} className="flex h-11 items-center gap-2 self-start rounded-[10px] border border-encre px-4 text-sm font-semibold"><Plus className="size-4" /> Ajouter une adresse</button>
      ) : (
        <form className="grid gap-3 sm:grid-cols-2" action={(f) => demarrer(async () => { const r = await ajouterAdresse(f); if (!r.ok) return setErreur(r.message ?? "Erreur"); setAjout(false); setErreur(null); router.refresh(); })}>
          <input name="label" placeholder="Nom de l'adresse (Maison, Travail…)" className={`${champ} sm:col-span-2`} aria-label="Nom de l'adresse" />
          <input name="first_name" required placeholder="Prénom" aria-label="Prénom" className={champ} />
          <input name="last_name" required placeholder="Nom" aria-label="Nom" className={champ} />
          <input name="phone" required type="tel" placeholder="Téléphone (22 123 456)" aria-label="Téléphone" className={champ} />
          <select name="governorate" required aria-label="Gouvernorat" className={champ} defaultValue=""><option value="" disabled>Gouvernorat</option>{GOUVERNORATS.map((g) => <option key={g}>{g}</option>)}</select>
          <input name="address" required placeholder="Adresse complète" aria-label="Adresse" className={`${champ} sm:col-span-2`} />
          <input name="city" required placeholder="Délégation / ville" aria-label="Ville" className={champ} />
          {erreur && <p role="alert" className="text-sm text-promo sm:col-span-2">{erreur}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={enCours} className="h-11 rounded-[10px] bg-encre px-5 font-semibold text-white">Enregistrer</button>
            <button type="button" onClick={() => setAjout(false)} className="h-11 rounded-[10px] px-4">Annuler</button>
          </div>
        </form>
      )}
    </div>
  );
}
