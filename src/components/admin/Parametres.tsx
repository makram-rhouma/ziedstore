"use client";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { useState } from "react";
import { enregistrerParametres, type DonneesParametres } from "@/actions/admin-contenu";
import { definirRole } from "@/actions/admin-medias";
import { champ, useAction } from "./contenu/Outils";

const GROUPES: { titre: string; champs: [keyof DonneesParametres, string, string?][] }[] = [
  { titre: "Boutique", champs: [["store_name", "Nom"], ["slogan", "Slogan"], ["phone", "Téléphone", "tel"], ["whatsapp", "WhatsApp (bouton flottant)", "tel"], ["email", "E-mail", "email"], ["address", "Adresse"]] },
  { titre: "Réseaux sociaux", champs: [["instagram_url", "Instagram", "url"], ["facebook_url", "Facebook", "url"], ["tiktok_url", "TikTok", "url"]] },
  { titre: "Facture (infos légales)", champs: [["matricule_fiscal", "Matricule fiscal"], ["rne", "RNE"]] },
  { titre: "Livraison", champs: [["free_shipping_threshold", "Livraison offerte dès (TND)", "number"], ["shipping_fee", "Frais de livraison (TND)", "number"], ["return_days", "Délai d'échange (jours)", "number"], ["low_stock_threshold", "Alerte stock faible (≤)", "number"], ["carrier_name", "Transporteur"], ["carrier_phone", "Téléphone du transporteur", "tel"]] },
];

export function FormParametres({ initial }: { initial: DonneesParametres }) {
  const { agir, enCours } = useAction();
  const [d, setD] = useState(initial);
  return (
    <form className="flex flex-col gap-6" action={() => agir(() => enregistrerParametres(d), "Paramètres enregistrés")}>
      {GROUPES.map((g) => (
        <fieldset key={g.titre} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-muet">{g.titre}</legend>
          {g.champs.map(([k, label, type]) => (
            <label key={k} className="flex flex-col gap-1 text-sm">{label}
              <input type={type ?? "text"} step={type === "number" ? "0.001" : undefined} value={String(d[k] ?? "")} onChange={(e) => setD({ ...d, [k]: e.target.value })} className={champ} />
            </label>
          ))}
        </fieldset>
      ))}
      <button disabled={enCours} className="h-11 self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-50">Enregistrer</button>
    </form>
  );
}

type Compte = { id: string; email: string; full_name: string | null; role: string };

export function ComptesAdmin({ comptes, moi }: { comptes: Compte[]; moi: string }) {
  const { agir, enCours } = useAction();
  const [email, setEmail] = useState("");
  const admins = comptes.filter((c) => c.role === "admin");
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        {admins.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-m border border-ligne bg-noir-2 p-3 text-sm">
            <ShieldCheck className="size-5 text-or" />
            <span className="min-w-0 flex-1"><b>{c.full_name || c.email}</b><span className="block text-muet">{c.email}</span></span>
            {c.id !== moi && (
              <button type="button" disabled={enCours} onClick={() => confirm(`Retirer les droits admin de ${c.email} ?`) && agir(() => definirRole(c.email, "customer"), "Droits retirés")}
                className="flex h-10 items-center gap-1 rounded-[8px] border border-promo/40 px-3 text-[#ff8a73]"><ShieldOff className="size-4" /> Retirer</button>
            )}
          </li>
        ))}
      </ul>
      <form className="flex flex-wrap gap-2" action={() => void (confirm(`Donner l'accès complet à l'administration à ${email} ?`) && agir(() => definirRole(email, "admin"), "Accès admin accordé", () => setEmail("")))}>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemple.tn (compte déjà inscrit)" className={`${champ} max-w-sm`} />
        <button className="h-11 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">Ajouter un admin</button>
      </form>
      <p className="text-xs text-muet">La personne doit d&apos;abord créer son compte sur /connexion. Vous ne pouvez pas retirer vos propres droits.</p>
    </div>
  );
}
