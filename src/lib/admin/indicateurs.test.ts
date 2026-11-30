import { test } from "node:test";
import assert from "node:assert/strict";
import { kpis, parGouvernorat, serie, type CommandeStat } from "./indicateurs.ts";

const c = (status: string, total: number, jour: string, phone = "22000000", governorate = "Tunis"): CommandeStat => ({ status, total, created_at: `${jour}T10:00:00Z`, governorate, phone });
const liste = [
  c("livree", 100, "2026-11-29"), c("livree", 50, "2026-11-30", "23000000", "Sfax"), c("retournee", 80, "2026-11-28"),
  c("annulee", 60, "2026-11-30"), c("nouvelle", 40, "2026-11-30", "24000000"), c("confirmee", 70, "2026-11-30"),
];

test("KPI", () => {
  const k = kpis(liste);
  assert.equal(k.ca, 150); // seulement les livrées
  assert.equal(k.commandes, 6);
  assert.equal(k.tauxConfirmation, 4 / 5); // nouvelle exclue ; annulée compte comme non confirmée
  assert.equal(k.tauxRetour, 1 / 3);
  assert.equal(k.panierMoyen, (100 + 50 + 40 + 70) / 4);
  assert.equal(k.clients, 3);
});
test("série 7 jours : annulées/retournées exclues, jours vides à 0", () => {
  const s = serie(liste, "7j", new Date("2026-11-30T12:00:00Z"));
  assert.equal(s.length, 7);
  assert.deepEqual(s.at(-1), { cle: "2026-11-30", label: s.at(-1)!.label, ventes: 160, commandes: 3 });
  assert.equal(s.find((x) => x.cle === "2026-11-28")!.ventes, 0);
});
test("série 12 mois", () => {
  const s = serie(liste, "12m", new Date("2026-11-30T12:00:00Z"));
  assert.equal(s.length, 12);
  assert.equal(s.at(-1)!.cle, "2026-11");
  assert.equal(s.at(-1)!.commandes, 4);
});
test("par gouvernorat", () => {
  const g = parGouvernorat(liste);
  assert.equal(g.get("Tunis"), 3);
  assert.equal(g.get("Sfax"), 1);
});
