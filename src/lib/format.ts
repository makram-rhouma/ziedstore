/** Prix tunisien : « 89 TND », « 89,500 TND » quand il y a des millimes, « 1 250 TND ». */
export function formatPrix(montant: number): string {
  const millimes = Math.round(montant * 1000);
  const entier = Math.trunc(millimes / 1000);
  const reste = Math.abs(millimes % 1000);
  const ent = Math.abs(entier).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const signe = millimes < 0 ? "−" : "";
  return `${signe}${ent}${reste ? "," + reste.toString().padStart(3, "0") : ""} TND`;
}

/** Garde les 8 chiffres d'un numéro tunisien (retire +216, espaces, tirets). null si invalide. */
export function normaliserTel(saisie: string): string | null {
  let d = saisie.replace(/\D/g, "");
  if (d.startsWith("00216")) d = d.slice(5);
  else if (d.startsWith("216") && d.length === 11) d = d.slice(3);
  return /^[2-9]\d{7}$/.test(d) ? d : null;
}

/** « +216 22 123 456 » */
export function formatTel(tel: string): string {
  const d = normaliserTel(tel) ?? tel;
  return d.length === 8 ? `+216 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}` : tel;
}

export const GOUVERNORATS = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", "Kairouan",
  "Kasserine", "Kébili", "Le Kef", "Mahdia", "La Manouba", "Médenine", "Monastir", "Nabeul",
  "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan",
] as const;

const ORDRE_TAILLES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
/** Compare deux tailles : XS < S < M < L < XL…, pointures dans l'ordre numérique, « Unique » à la fin. */
export function comparerTailles(a: string, b: string): number {
  const ia = ORDRE_TAILLES.indexOf(a.toUpperCase()), ib = ORDRE_TAILLES.indexOf(b.toUpperCase());
  if (ia >= 0 && ib >= 0) return ia - ib;
  if (ia >= 0 !== ib >= 0) return ia >= 0 ? -1 : 1;
  return a.localeCompare(b, "fr", { numeric: true });
}
