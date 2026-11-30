import { test } from "node:test";
import assert from "node:assert/strict";
import { transitionValide, TRANSITIONS, STATUTS } from "./statuts.ts";

test("flux normal autorisé", () => {
  assert.ok(transitionValide("confirmee", "prete"));
  assert.ok(transitionValide("prete", "expediee"));
  assert.ok(transitionValide("expediee", "livree"));
  assert.ok(transitionValide("expediee", "retournee"));
});
test("sauts et retours interdits", () => {
  assert.ok(!transitionValide("nouvelle", "expediee")); // pas d'expédition sans confirmation
  assert.ok(!transitionValide("livree", "retournee"));
  assert.ok(!transitionValide("annulee", "confirmee"));
  assert.ok(!transitionValide("inconnu", "prete"));
});
test("chaque statut a une entrée de transition", () => {
  assert.deepEqual(Object.keys(TRANSITIONS).sort(), Object.keys(STATUTS).sort());
});
