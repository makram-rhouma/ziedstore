"use client";

/** Reçu d'une commande, gardé sur l'appareil du client (aucun envoi serveur) pour la retrouver et la suivre. */
export type Recu = {
  numero: string;
  date: string;
  total: number;
  sousTotal: number;
  remise: number;
  livraison: number;
  promo: string | null;
  client: { nom: string; telephone: string; adresse: string; ville: string; gouvernorat: string };
  lignes: { nom: string; couleur: string; taille: string; quantite: number; prix: number }[];
};

const CLE = "zs-recus";
const MAX = 10;

export function lireRecus(): Recu[] {
  try {
    const l = JSON.parse(localStorage.getItem(CLE) ?? "[]");
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}

export function sauverRecu(r: Recu) {
  const l = [r, ...lireRecus().filter((x) => x.numero !== r.numero)].slice(0, MAX);
  localStorage.setItem(CLE, JSON.stringify(l));
}

export const trouverRecu = (numero: string) => lireRecus().find((r) => r.numero === numero) ?? null;

export function oublierRecu(numero: string) {
  localStorage.setItem(CLE, JSON.stringify(lireRecus().filter((r) => r.numero !== numero)));
}
