// Aperçu des PDF avec des données fictives : npx tsx scripts/apercu-pdf.tsx <dossier>
/* eslint-disable @typescript-eslint/no-require-imports -- les modules sont chargés après avoir neutralisé « server-only » */
import React from "react";
import { renderToFile } from "@react-pdf/renderer";

const boutique = { store_name: "Zied Store", slogan: "Wear the best", address: "Tunis", phone: "71000000", email: "contact@exemple.tn", carrier_name: "First Delivery", matricule_fiscal: "0000000/X/A/M/000", rne: "B000000" } as never;
// « server-only » refuse tout import hors serveur Next : on le neutralise pour ce script local.
require.cache[require.resolve("server-only")] = { exports: {} } as NodeJS.Module;
const { DocBordereaux, DocFacture } = require("../src/lib/pdf/documents") as typeof import("../src/lib/pdf/documents");
const { codeBarres, qrCode } = require("../src/lib/pdf/codes") as typeof import("../src/lib/pdf/codes");

const base = async (n: string) => ({
  order_number: n, customer_name: "Client Test", phone: "20000000", phone2: "50000000", address: "1 rue de test, résidence Jasmin", city: "La Marsa", delegation: "La Marsa",
  governorate: "Tunis", total: 185.5, subtotal: 178.5, discount: 0, shipping_fee: 7, promo_code: null, note: "Appeler avant de passer", package_count: 1,
  created_at: new Date().toISOString(), invoice_number: "FZS-2026-00001", email: null,
  items: [{ product_name: "Hoodie Signature Zied", color_name: "Noir", size: "L", unit_price: 89, quantity: 1 }, { product_name: "Pantalon Jogger Luxe", color_name: "Gris", size: "M", unit_price: 89.5, quantity: 1 }],
  codeBarres: await codeBarres(n), qr: await qrCode(`https://zied-store.netlify.app/suivi?n=${n}`),
});
async function main() {
  const S = process.argv[2];
  const cmds = await Promise.all(["ZS-1042", "ZS-1043", "ZS-1044", "ZS-1045", "ZS-1046"].map(base));
  await renderToFile(<DocBordereaux commandes={cmds} boutique={boutique} format="a6" />, `${S}/bordereau-a6.pdf`);
  await renderToFile(<DocBordereaux commandes={cmds} boutique={boutique} format="a4" />, `${S}/bordereau-a4.pdf`);
  await renderToFile(<DocFacture c={cmds[0]} boutique={boutique} />, `${S}/facture.pdf`);
  console.log("PDF OK");
}
main();
