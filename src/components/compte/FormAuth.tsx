"use client";
import { useActionState, useState } from "react";
import { seConnecter, sInscrire } from "@/actions/auth";

const champ = "h-12 w-full rounded-[10px] border border-black/15 bg-white px-3.5 outline-none focus:border-or-fonce focus:ring-2 focus:ring-or/30";

export function FormAuth({ suite }: { suite: string }) {
  const [mode, setMode] = useState<"connexion" | "inscription">("connexion");
  const [etatC, connexion, enC] = useActionState(seConnecter, null);
  const [etatI, inscription, enI] = useActionState(sInscrire, null);
  const etat = mode === "connexion" ? etatC : etatI;

  return (
    <div className="mx-auto w-full max-w-md rounded-l bg-white p-6 sm:p-8">
      <div className="mb-6 grid grid-cols-2 rounded-full bg-black/5 p-1" role="tablist">
        {(["connexion", "inscription"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)}
            className={`min-h-11 rounded-full text-sm font-semibold ${mode === m ? "bg-encre text-white" : ""}`}>
            {m === "connexion" ? "Se connecter" : "Créer un compte"}
          </button>
        ))}
      </div>
      <form action={mode === "connexion" ? connexion : inscription} className="flex flex-col gap-4">
        <input type="hidden" name="suite" value={suite} />
        {mode === "inscription" && (
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Nom complet<input name="nom" required autoComplete="name" className={`${champ} font-normal`} /></label>
        )}
        <label className="flex flex-col gap-1.5 text-sm font-semibold">E-mail<input name="email" type="email" required autoComplete="email" className={`${champ} font-normal`} /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Mot de passe
          <input name="motDePasse" type="password" required minLength={8} autoComplete={mode === "connexion" ? "current-password" : "new-password"} className={`${champ} font-normal`} />
        </label>
        {etat && <p role="alert" className={`text-sm ${etat.ok ? "text-ok" : "text-promo"}`}>{etat.message}</p>}
        <button disabled={enC || enI} className="h-12 rounded-[12px] bg-encre font-semibold text-white disabled:opacity-60">
          {mode === "connexion" ? "Se connecter" : "Créer mon compte"}
        </button>
      </form>
    </div>
  );
}
