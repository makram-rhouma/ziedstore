import { z } from "zod";
import { GOUVERNORATS, normaliserTel } from "./format.ts";

const texte = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, "Trop long");
const tel = z.string().transform((v, ctx) => {
  const t = normaliserTel(v);
  if (!t) ctx.addIssue({ code: "custom", message: "Numéro tunisien à 8 chiffres (ex. 22 123 456)" });
  return t ?? "";
});

/** Formulaire de commande (validé côté client ET côté serveur). */
export const schemaCommande = z.object({
  prenom: texte(2, 60, "Prénom obligatoire"),
  nom: texte(2, 60, "Nom obligatoire"),
  telephone: tel,
  telephone2: z.string().trim().max(20).transform((v, ctx) => {
    if (!v) return "";
    const t = normaliserTel(v);
    if (!t) ctx.addIssue({ code: "custom", message: "Numéro invalide" });
    return t ?? "";
  }),
  email: z.union([z.literal(""), z.email("E-mail invalide").max(120)]),
  adresse: texte(5, 200, "Adresse complète obligatoire"),
  gouvernorat: z.enum(GOUVERNORATS, { message: "Choisissez un gouvernorat" }),
  ville: texte(2, 80, "Délégation ou ville obligatoire"),
  note: z.string().trim().max(500, "500 caractères maximum"),
});
export type DonneesCommande = z.input<typeof schemaCommande>;

export const schemaLignes = z
  .array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(20) }))
  .min(1, "Panier vide")
  .max(50);
