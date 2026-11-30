import "server-only";
import bwipjs from "bwip-js/node";

/** Code-barres Code 128 et QR code en PNG (data URI) pour les PDF. */
export async function codeBarres(texte: string) {
  const png = await bwipjs.toBuffer({ bcid: "code128", text: texte, scale: 3, height: 12, includetext: false, backgroundcolor: "FFFFFF" });
  return `data:image/png;base64,${png.toString("base64")}`;
}

export async function qrCode(texte: string) {
  const png = await bwipjs.toBuffer({ bcid: "qrcode", text: texte, scale: 4, backgroundcolor: "FFFFFF" });
  return `data:image/png;base64,${png.toString("base64")}`;
}
