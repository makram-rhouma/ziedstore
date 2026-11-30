// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrix, formatTel, normaliserTel, GOUVERNORATS } from "./format.ts";

test("formatPrix", () => {
  assert.equal(formatPrix(89), "89 TND");
  assert.equal(formatPrix(89.5), "89,500 TND");
  assert.equal(formatPrix(7.005), "7,005 TND");
  assert.equal(formatPrix(1250), "1 250 TND");
  assert.equal(formatPrix(0), "0 TND");
});

test("téléphone tunisien", () => {
  assert.equal(normaliserTel("+216 22 123 456"), "22123456");
  assert.equal(normaliserTel("0021698765432"), "98765432");
  assert.equal(normaliserTel("12345678"), null); // ne commence pas par 2-9
  assert.equal(normaliserTel("2212345"), null);
  assert.equal(formatTel("22123456"), "+216 22 123 456");
});

test("24 gouvernorats", () => assert.equal(new Set(GOUVERNORATS).size, 24));

test("ordre des tailles", async () => {
  const { comparerTailles } = await import("./format.ts");
  assert.deepEqual(["XL", "S", "L", "M", "XS"].sort(comparerTailles), ["XS", "S", "M", "L", "XL"]);
  assert.deepEqual(["42", "39", "40"].sort(comparerTailles), ["39", "40", "42"]);
});
