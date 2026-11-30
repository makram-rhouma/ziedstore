/** Même règle que create_order : livraison offerte si (sous-total − remise) ≥ seuil. Affichage seulement. */
export function calculerTotaux(sousTotal: number, remise: number, seuil: number, frais: number) {
  const r = Math.min(Math.max(remise, 0), sousTotal);
  const livraison = sousTotal === 0 || sousTotal - r >= seuil ? 0 : frais;
  const total = Math.round((sousTotal - r + livraison) * 1000) / 1000;
  return { remise: r, livraison, total, resteAvantGratuit: Math.max(0, seuil - (sousTotal - r)) };
}
