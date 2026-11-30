import { test } from "node:test";
import assert from "node:assert/strict";
import { schemaCommande, schemaLignes } from "./schema-commande.ts";

const ok = { prenom: "Amel", nom: "Ben Ali", telephone: "+216 22 123 456", telephone2: "", email: "", adresse: "12 rue de Marseille", gouvernorat: "Tunis", ville: "La Marsa", note: "" };

test("commande valide : téléphone normalisé", () => {
  const r = schemaCommande.parse(ok);
  assert.equal(r.telephone, "22123456");
});
test("téléphone invalide refusé", () => {
  assert.equal(schemaCommande.safeParse({ ...ok, telephone: "12345678" }).success, false);
});
test("gouvernorat hors liste refusé", () => {
  assert.equal(schemaCommande.safeParse({ ...ok, gouvernorat: "Paris" }).success, false);
});
test("e-mail optionnel mais valide s'il est donné", () => {
  assert.equal(schemaCommande.safeParse({ ...ok, email: "pas-un-mail" }).success, false);
  assert.equal(schemaCommande.safeParse({ ...ok, email: "a@b.tn" }).success, true);
});
test("lignes : quantité bornée, uuid exigé", () => {
  assert.equal(schemaLignes.safeParse([{ variant_id: "x", quantity: 1 }]).success, false);
  assert.equal(schemaLignes.safeParse([{ variant_id: "8f3c1c2e-4b1a-4c6e-9d2f-1a2b3c4d5e6f", quantity: 21 }]).success, false);
  assert.equal(schemaLignes.safeParse([]).success, false);
});
