import { test } from "node:test";
import assert from "node:assert/strict";
import { ecrireCsv, lireCsv } from "./csv.ts";

test("aller-retour avec ; guillemets et retours ligne", () => {
  const donnees = [["slug", "nom"], ["hoodie", 'Hoodie "Signature"; noir'], ["robe", "Robe\nmidi"]];
  const lu = lireCsv(ecrireCsv(donnees));
  assert.deepEqual(lu, [["slug", "nom"], ["hoodie", 'Hoodie "Signature"; noir'], ["robe", "Robe midi"]]);
});
test("séparateur virgule détecté, lignes vides ignorées", () => {
  assert.deepEqual(lireCsv("a,b\r\n1,2\r\n\r\n"), [["a", "b"], ["1", "2"]]);
});
test("injection de formule neutralisée, nombres négatifs intacts", () => {
  assert.ok(ecrireCsv([["=SOMME(A1)"]]).includes(`"'=SOMME(A1)"`));
  assert.ok(ecrireCsv([["-5"]]).includes(`"-5"`));
});
