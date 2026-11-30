import { test } from "node:test";
import assert from "node:assert/strict";
import { calculerTotaux } from "./totaux.ts";

test("livraison payante sous le seuil", () => {
  assert.deepEqual(calculerTotaux(89, 0, 99, 7), { remise: 0, livraison: 7, total: 96, resteAvantGratuit: 10 });
});
test("livraison offerte au seuil exact", () => {
  assert.equal(calculerTotaux(99, 0, 99, 7).livraison, 0);
});
test("la remise peut faire repasser sous le seuil", () => {
  const t = calculerTotaux(110, 20, 99, 7);
  assert.equal(t.livraison, 7);
  assert.equal(t.total, 97);
});
test("remise bornée au sous-total, panier vide sans frais", () => {
  assert.equal(calculerTotaux(30, 50, 99, 7).remise, 30);
  assert.equal(calculerTotaux(0, 0, 99, 7).total, 0);
});
test("millimes", () => {
  assert.equal(calculerTotaux(45.5, 4.55, 99, 7.005).total, 47.955);
});
