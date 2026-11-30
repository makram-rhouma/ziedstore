import { test } from "node:test";
import assert from "node:assert/strict";
import { slugifier } from "./slug.ts";

test("slug propre", () => {
  assert.equal(slugifier("Hoodie Signature Zied"), "hoodie-signature-zied");
  assert.equal(slugifier("  Robe Été — 2026 !"), "robe-ete-2026");
  assert.equal(slugifier("hoodie signature zied"), "hoodie-signature-zied");
});
test("pendant la saisie, le tiret final reste", () => {
  assert.equal(slugifier("robe ", true), "robe-");
  assert.equal(slugifier("robe ", false), "robe");
});
