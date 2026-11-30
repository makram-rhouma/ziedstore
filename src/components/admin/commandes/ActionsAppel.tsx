"use client";
import { MessageCircle, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { enregistrerAppel } from "@/actions/admin-commandes";
import { RESULTATS_APPEL } from "@/lib/admin/statuts";
import { formatTel } from "@/lib/format";

/** Appeler / WhatsApp puis un clic pour enregistrer le résultat de l'appel. */
export function ActionsAppel({ id, numero, tel, tel2, prenom, suivant }: { id: string; numero: string; tel: string; tel2: string | null; prenom: string; suivant?: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [enCours, demarrer] = useTransition();
  const msg = encodeURIComponent(`Bonjour ${prenom}, c'est Zied Store 👋 Nous vous contactons pour confirmer votre commande ${numero}.`);

  const valider = (resultat: string) =>
    demarrer(async () => {
      try {
        const r = await enregistrerAppel(id, resultat, note);
        if (!r.ok) return void toast.error(r.message);
        toast.success(resultat === "confirmee" ? "Commande confirmée ✦" : "Appel enregistré");
        setNote("");
        if (suivant) router.push(suivant);
        else router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <a href={`tel:+216${tel}`} className="flex h-12 items-center justify-center gap-2 rounded-[12px] bg-or-grad px-5 font-bold text-[#1A1407]">
          <Phone className="size-5" /> Appeler {formatTel(tel)}
        </a>
        <a href={`https://wa.me/216${tel}?text=${msg}`} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-[12px] bg-[#25D366] px-5 font-semibold text-white">
          <MessageCircle className="size-5" /> WhatsApp
        </a>
        {tel2 && (
          <a href={`tel:+216${tel2}`} className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-[12px] border border-ligne px-5 text-sm font-semibold">
            <Phone className="size-4" /> 2ᵉ numéro {formatTel(tel2)}
          </a>
        )}
      </div>
      <label className="flex flex-col gap-1.5 text-sm text-muet">
        Note d&apos;appel (facultatif)
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Ex. rappeler après 18 h, taille changée en M…"
          className="h-11 rounded-[10px] border border-ligne bg-noir-3 px-3 text-texte placeholder:text-muet/70" />
      </label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="group" aria-label="Résultat de l'appel">
        {RESULTATS_APPEL.map((r) => (
          <button key={r.valeur} type="button" disabled={enCours} onClick={() => valider(r.valeur)}
            className={`min-h-12 rounded-[10px] px-2 text-sm font-semibold transition active:scale-[0.97] disabled:opacity-50 ${r.style} ${r.valeur === "confirmee" ? "col-span-2 sm:col-span-1" : ""}`}>
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
