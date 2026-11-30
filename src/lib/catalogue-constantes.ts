// Constantes partagées client/serveur (sans dépendance Supabase).
export const PAR_PAGE = 12;
export const TRIS = { nouveautes: "Nouveautés", "prix-asc": "Prix croissant", "prix-desc": "Prix décroissant", populaires: "Populaires" } as const;
export type Tri = keyof typeof TRIS;
