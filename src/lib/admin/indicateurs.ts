// Calculs du tableau de bord (fonctions pures, testées).
export type CommandeStat = { status: string; total: number; created_at: string; governorate: string; phone: string };

const ANNULEES = new Set(["annulee", "retournee"]);
const EN_ATTENTE = new Set(["nouvelle", "injoignable"]);
const jour = (d: Date) => d.toISOString().slice(0, 10);

export function kpis(commandes: CommandeStat[]) {
  const traitees = commandes.filter((c) => !EN_ATTENTE.has(c.status));
  const confirmees = traitees.filter((c) => c.status !== "annulee");
  const finies = commandes.filter((c) => c.status === "livree" || c.status === "retournee");
  const valides = commandes.filter((c) => !ANNULEES.has(c.status));
  const ca = commandes.filter((c) => c.status === "livree").reduce((n, c) => n + Number(c.total), 0);
  return {
    ca,
    commandes: commandes.length,
    tauxConfirmation: traitees.length ? confirmees.length / traitees.length : 0,
    tauxRetour: finies.length ? finies.filter((c) => c.status === "retournee").length / finies.length : 0,
    panierMoyen: valides.length ? valides.reduce((n, c) => n + Number(c.total), 0) / valides.length : 0,
    clients: new Set(commandes.map((c) => c.phone)).size,
  };
}

/** Ventes (hors annulées/retournées) par jour sur `jours` jours, ou par mois sur 12 mois. */
export function serie(commandes: CommandeStat[], periode: "7j" | "30j" | "12m", maintenant = new Date()) {
  const valides = commandes.filter((c) => !ANNULEES.has(c.status));
  if (periode === "12m") {
    const mois = Array.from({ length: 12 }, (_, k) => {
      const d = new Date(Date.UTC(maintenant.getUTCFullYear(), maintenant.getUTCMonth() - 11 + k, 1));
      return { cle: d.toISOString().slice(0, 7), label: d.toLocaleDateString("fr-TN", { month: "short", timeZone: "UTC" }), ventes: 0, commandes: 0 };
    });
    for (const c of valides) {
      const m = mois.find((x) => x.cle === c.created_at.slice(0, 7));
      if (m) { m.ventes += Number(c.total); m.commandes++; }
    }
    return mois;
  }
  const n = periode === "7j" ? 7 : 30;
  const jours = Array.from({ length: n }, (_, k) => {
    const d = new Date(maintenant.getTime() - (n - 1 - k) * 864e5);
    return { cle: jour(d), label: d.toLocaleDateString("fr-TN", { day: "2-digit", month: "short", timeZone: "UTC" }), ventes: 0, commandes: 0 };
  });
  for (const c of valides) {
    const j = jours.find((x) => x.cle === c.created_at.slice(0, 10));
    if (j) { j.ventes += Number(c.total); j.commandes++; }
  }
  return jours;
}

export function parGouvernorat(commandes: CommandeStat[]) {
  const m = new Map<string, number>();
  for (const c of commandes) if (!ANNULEES.has(c.status)) m.set(c.governorate, (m.get(c.governorate) ?? 0) + 1);
  return m;
}
