import React from "react";
/* eslint-disable jsx-a11y/alt-text -- <Image> de @react-pdf/renderer : rendu PDF, pas d'attribut alt */
import "server-only";
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatPrix, formatTel } from "@/lib/format";
import type { Settings } from "@/lib/settings";
import { LOGO_PDF, LOGO_RATIO } from "./logo";

// Helvetica (police PDF standard) ne connaît pas les espaces fines ni le signe moins typographique.
const prix = (n: number) => formatPrix(n).replace(/[  ]/g, " ").replace("−", "-");
const tel = (t: string | null) => (t ? formatTel(t) : "");
const date = (d: string | Date) => new Date(d).toLocaleDateString("fr-TN", { day: "2-digit", month: "2-digit", year: "numeric" });

export type CommandePdf = {
  order_number: string; customer_name: string; phone: string; phone2: string | null; address: string; city: string;
  delegation: string | null; governorate: string; total: number; subtotal: number; discount: number; shipping_fee: number;
  promo_code: string | null; note: string | null; package_count: number; created_at: string; invoice_number: string | null; email: string | null;
  items: { product_name: string; color_name: string | null; size: string | null; unit_price: number; quantity: number }[];
  codeBarres: string; qr: string;
};

const OR = "#A97C2F";
const s = StyleSheet.create({
  etiquette: { width: 283.5, height: 420, padding: 12, fontFamily: "Helvetica", fontSize: 8.5, color: "#111", borderWidth: 1, borderColor: "#111", borderStyle: "dashed" },
  ligne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  titre: { fontFamily: "Helvetica-Bold", fontSize: 7, letterSpacing: 1, color: OR, marginBottom: 2 },
  bloc: { borderTopWidth: 1, borderTopColor: "#ccc", paddingTop: 6, marginTop: 6 },
  gras: { fontFamily: "Helvetica-Bold" },
  cod: { marginTop: 6, backgroundColor: "#111", color: "#fff", padding: 6, borderRadius: 4, alignItems: "center" },
});

function Etiquette({ c, boutique }: { c: CommandePdf; boutique: Settings }) {
  const designation = c.items.map((i) => `${i.quantity}x ${i.product_name} (${[i.color_name, i.size].filter(Boolean).join("/")})`).join(", ");
  return (
    <View style={s.etiquette} wrap={false}>
      <View style={s.ligne}>
        <Image src={LOGO_PDF} style={{ width: 46, height: 46 / LOGO_RATIO }} />
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[s.gras, { fontSize: 13 }]}>{c.order_number}</Text>
          <Text>{date(new Date())} · {boutique.carrier_name}</Text>
          <Text>Colis : {c.package_count}</Text>
        </View>
      </View>

      <View style={s.bloc}>
        <Text style={s.titre}>EXPÉDITEUR</Text>
        <Text style={s.gras}>{boutique.store_name}</Text>
        {boutique.address ? <Text>{boutique.address}</Text> : null}
        {boutique.phone ? <Text>{tel(boutique.phone)}</Text> : null}
      </View>

      <View style={s.bloc}>
        <Text style={s.titre}>DESTINATAIRE</Text>
        <Text style={[s.gras, { fontSize: 12 }]}>{c.customer_name}</Text>
        <Text style={[s.gras, { fontSize: 11 }]}>{tel(c.phone)}{c.phone2 ? `  /  ${tel(c.phone2)}` : ""}</Text>
        <Text style={{ marginTop: 2 }}>{c.address}</Text>
        <Text>{[c.delegation, c.city].filter((v, i, a) => v && a.indexOf(v) === i).join(", ")}</Text>
        <Text style={[s.gras, { fontSize: 11 }]}>{c.governorate.toUpperCase()}</Text>
      </View>

      <View style={s.cod}>
        <Text style={{ fontSize: 7, letterSpacing: 1 }}>MONTANT À ENCAISSER (COD)</Text>
        <Text style={[s.gras, { fontSize: 20 }]}>{prix(Number(c.total))}</Text>
      </View>

      <View style={s.bloc}>
        <Text style={s.titre}>DÉSIGNATION</Text>
        <Text>{designation.length > 230 ? `${designation.slice(0, 227)}...` : designation}</Text>
        {c.note ? <Text style={{ marginTop: 3 }}>Note : {c.note.slice(0, 160)}</Text> : null}
      </View>

      <View style={[s.ligne, { marginTop: "auto", paddingTop: 6 }]}>
        <Image src={c.codeBarres} style={{ width: 175, height: 42 }} />
        <Image src={c.qr} style={{ width: 52, height: 52 }} />
      </View>
    </View>
  );
}

/** Bordereaux First Delivery : A6 / 10×15 (un par page) ou A4 (4 par page, à découper). */
export function DocBordereaux({ commandes, boutique, format }: { commandes: CommandePdf[]; boutique: Settings; format: "a6" | "a4" }) {
  if (format === "a4") {
    const pages: CommandePdf[][] = [];
    for (let i = 0; i < commandes.length; i += 4) pages.push(commandes.slice(i, i + 4));
    return (
      <Document title="Bordereaux First Delivery" author={boutique.store_name}>
        {pages.map((p, k) => (
          <Page key={k} size="A4" style={{ flexDirection: "row", flexWrap: "wrap", padding: 7, gap: 0 }}>
            {p.map((c) => <View key={c.order_number} style={{ width: "50%", height: "50%", alignItems: "center", justifyContent: "center" }}><Etiquette c={c} boutique={boutique} /></View>)}
          </Page>
        ))}
      </Document>
    );
  }
  return (
    <Document title="Bordereaux First Delivery" author={boutique.store_name}>
      {commandes.map((c) => (
        <Page key={c.order_number} size={[283.5, 425.2]} style={{ padding: 2 }}>
          <Etiquette c={c} boutique={boutique} />
        </Page>
      ))}
    </Document>
  );
}

const f = StyleSheet.create({
  page: { padding: 42, fontFamily: "Helvetica", fontSize: 10, color: "#111" },
  th: { fontFamily: "Helvetica-Bold", fontSize: 8, color: OR, letterSpacing: 0.8 },
  tr: { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#e5e2dc" },
  total: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
});

/** Facture A4 (numéro FZS-AAAA-00001 attribué une seule fois en base). */
export function DocFacture({ c, boutique }: { c: CommandePdf; boutique: Settings }) {
  const col = [{ w: "52%" }, { w: "16%", a: "right" as const }, { w: "12%", a: "right" as const }, { w: "20%", a: "right" as const }];
  return (
    <Document title={`Facture ${c.invoice_number}`} author={boutique.store_name}>
      <Page size="A4" style={f.page}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <Image src={LOGO_PDF} style={{ width: 90, height: 90 / LOGO_RATIO }} />
            <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 6 }}>{boutique.store_name}</Text>
            {boutique.address ? <Text>{boutique.address}</Text> : null}
            {boutique.phone ? <Text>Tél. {tel(boutique.phone)}</Text> : null}
            {boutique.email ? <Text>{boutique.email}</Text> : null}
            {boutique.matricule_fiscal ? <Text>Matricule fiscal : {boutique.matricule_fiscal}</Text> : null}
            {boutique.rne ? <Text>RNE : {boutique.rne}</Text> : null}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 22, letterSpacing: 2 }}>FACTURE</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 12, color: OR, marginTop: 4 }}>{c.invoice_number}</Text>
            <Text style={{ marginTop: 6 }}>Date : {date(new Date())}</Text>
            <Text>Commande : {c.order_number} du {date(c.created_at)}</Text>
          </View>
        </View>

        <View style={{ marginTop: 28, padding: 12, backgroundColor: "#F4F2EE", borderRadius: 6 }}>
          <Text style={f.th}>FACTURÉ À</Text>
          <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 4 }}>{c.customer_name}</Text>
          <Text>{c.address}, {c.city}, {c.governorate}</Text>
          <Text>Tél. {tel(c.phone)}{c.email ? `  ·  ${c.email}` : ""}</Text>
        </View>

        <View style={{ marginTop: 24 }}>
          <View style={[f.tr, { borderBottomColor: OR }]}>
            {["DÉSIGNATION", "PRIX UNIT.", "QTÉ", "MONTANT"].map((t, i) => <Text key={t} style={[f.th, { width: col[i].w, textAlign: col[i].a }]}>{t}</Text>)}
          </View>
          {c.items.map((i, k) => (
            <View key={k} style={f.tr}>
              <Text style={{ width: col[0].w }}>{i.product_name}{i.color_name || i.size ? ` — ${[i.color_name, i.size].filter(Boolean).join(" / ")}` : ""}</Text>
              <Text style={{ width: col[1].w, textAlign: "right" }}>{prix(Number(i.unit_price))}</Text>
              <Text style={{ width: col[2].w, textAlign: "right" }}>{i.quantity}</Text>
              <Text style={{ width: col[3].w, textAlign: "right" }}>{prix(Number(i.unit_price) * i.quantity)}</Text>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 14, marginLeft: "auto", width: 220 }}>
          <View style={f.total}><Text>Sous-total</Text><Text>{prix(Number(c.subtotal))}</Text></View>
          {Number(c.discount) > 0 ? <View style={f.total}><Text>Remise{c.promo_code ? ` (${c.promo_code})` : ""}</Text><Text>- {prix(Number(c.discount))}</Text></View> : null}
          <View style={f.total}><Text>Livraison</Text><Text>{Number(c.shipping_fee) ? prix(Number(c.shipping_fee)) : "Offerte"}</Text></View>
          <View style={[f.total, { borderTopWidth: 1.5, borderTopColor: "#111", marginTop: 4, paddingTop: 6 }]}>
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 12 }}>Total TTC</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 12 }}>{prix(Number(c.total))}</Text>
          </View>
        </View>

        <View style={{ marginTop: 22, padding: 10, borderWidth: 1, borderColor: OR, borderRadius: 6 }}>
          <Text style={{ fontFamily: "Helvetica-Bold" }}>Paiement à la livraison</Text>
          <Text>Montant réglé en espèces au livreur à la réception du colis.</Text>
        </View>

        <Text style={{ position: "absolute", bottom: 30, left: 42, right: 42, textAlign: "center", fontSize: 8, color: "#777" }} fixed>
          {boutique.store_name} — {boutique.slogan ?? "Wear the best"} · Merci pour votre confiance
        </Text>
      </Page>
    </Document>
  );
}
