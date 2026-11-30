// Statuts de commande et transitions autorisées (partagé client/serveur).
export const STATUTS = {
  nouvelle: { label: "Nouvelle", couleur: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  injoignable: { label: "Injoignable", couleur: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  confirmee: { label: "Confirmée", couleur: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  prete: { label: "Prête", couleur: "bg-violet-500/15 text-violet-300 border-violet-500/30" },
  expediee: { label: "Expédiée", couleur: "bg-or/15 text-or-clair border-or/30" },
  livree: { label: "Livrée", couleur: "bg-green-600/20 text-green-300 border-green-600/40" },
  annulee: { label: "Annulée", couleur: "bg-white/5 text-muet border-white/10" },
  retournee: { label: "Retournée", couleur: "bg-promo/15 text-[#ff8a73] border-promo/30" },
} as const;
export type Statut = keyof typeof STATUTS;

/** Changements de statut manuels (les appels passent par log_call). */
export const TRANSITIONS: Record<Statut, Statut[]> = {
  nouvelle: ["annulee"],
  injoignable: ["annulee"],
  confirmee: ["prete", "annulee"],
  prete: ["expediee", "confirmee", "annulee"],
  expediee: ["livree", "retournee"],
  livree: [],
  annulee: [],
  retournee: [],
};

export const MODIFIABLE: Statut[] = ["nouvelle", "injoignable", "confirmee"];

export const RESULTATS_APPEL = [
  { valeur: "confirmee", label: "Confirmée", style: "bg-emerald-600 text-white" },
  { valeur: "injoignable", label: "Injoignable", style: "bg-amber-500 text-encre" },
  { valeur: "rappeler", label: "Rappeler plus tard", style: "bg-noir-3 text-texte border border-ligne" },
  { valeur: "annulee", label: "Annulée", style: "bg-noir-3 text-[#ff8a73] border border-promo/40" },
  { valeur: "faux_numero", label: "Faux numéro", style: "bg-noir-3 text-[#ff8a73] border border-promo/40" },
] as const;
export type ResultatAppel = (typeof RESULTATS_APPEL)[number]["valeur"];

export const transitionValide = (de: string, vers: string) => (TRANSITIONS[de as Statut] ?? []).includes(vers as Statut);
