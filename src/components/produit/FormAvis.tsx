"use client";
import Link from "next/link";
import { Star } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { deposerAvis } from "@/actions/avis";

/** Formulaire d'avis (clients connectés) ; la fiche reste statique, la session est lue côté navigateur. */
export function FormAvis({ productId, slug }: { productId: string; slug: string }) {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [note, setNote] = useState(5);
  const [texte, setTexte] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [enCours, demarrer] = useTransition();
  useEffect(() => {
    // Supabase chargé à la demande : la fiche produit reste légère
    import("@/lib/supabase/client").then(({ createClient }) => createClient().auth.getSession()).then(({ data }) => setConnecte(!!data.session));
  }, []);

  if (connecte === null) return null;
  if (!connecte)
    return <p className="mt-4 text-gris"><Link href={`/connexion?suite=/produit/${slug}`} className="font-semibold text-encre underline underline-offset-4">Connectez-vous</Link> pour donner votre avis.</p>;
  if (msg?.ok) return <p className="mt-4 rounded-m bg-white p-4 text-ok" role="status">{msg.message}</p>;

  return (
    <form action={() => demarrer(async () => setMsg(await deposerAvis(productId, note, texte)))} className="mt-6 flex max-w-xl flex-col gap-3 rounded-m bg-white p-5">
      <p className="font-semibold">Votre avis</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Note">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={note === n} aria-label={`${n} sur 5`} onClick={() => setNote(n)} className="grid size-11 place-items-center text-or-sombre">
            <Star className={`size-6 ${n <= note ? "fill-current" : ""}`} />
          </button>
        ))}
      </div>
      <label htmlFor="avis-texte" className="sr-only">Commentaire</label>
      <textarea id="avis-texte" required minLength={5} maxLength={800} rows={3} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Taille, matière, livraison…"
        className="rounded-[10px] border border-black/15 p-3 outline-none focus:border-or-sombre" />
      {msg && !msg.ok && <p role="alert" className="text-sm text-promo">{msg.message}</p>}
      <button disabled={enCours} className="h-11 self-start rounded-[10px] bg-encre px-5 font-semibold text-white disabled:opacity-60">Envoyer</button>
    </form>
  );
}
