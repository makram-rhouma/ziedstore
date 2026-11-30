"use client";
import { useActionState } from "react";
import { inscrireNewsletter } from "@/actions/newsletter";

export function Newsletter() {
  const [etat, action, enCours] = useActionState(inscrireNewsletter, null);
  return (
    <form action={action} className="mt-3">
      <div className="flex gap-2">
        <label htmlFor="nl" className="sr-only">Votre e-mail</label>
        <input id="nl" name="email" type="email" required placeholder="Votre e-mail" autoComplete="email"
          className="h-12 min-w-0 flex-1 rounded-[12px] border border-ligne bg-noir-3 px-3.5 text-white placeholder:text-muet focus:border-or focus:outline-none" />
        {/* honeypot invisible pour les robots */}
        <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={enCours} className="h-12 rounded-[12px] bg-or-grad px-[18px] font-semibold text-[#1A1407] disabled:opacity-60">
          S&apos;inscrire
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-sm ${etat?.ok ? "text-or-clair" : "text-promo"}`}>{etat?.message}</p>
    </form>
  );
}
