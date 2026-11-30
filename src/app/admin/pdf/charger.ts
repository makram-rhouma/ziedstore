import "server-only";
import { requireAdmin } from "@/lib/supabase/server";
import { codeBarres, qrCode } from "@/lib/pdf/codes";
import type { CommandePdf } from "@/lib/pdf/documents";

const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zied-store.netlify.app";

/** Commandes + articles + codes-barres, prêts pour les PDF (admin uniquement). */
export async function chargerCommandesPdf(ids: string[]): Promise<CommandePdf[]> {
  const supabase = await requireAdmin();
  const sures = ids.filter((i) => /^[0-9a-f-]{36}$/i.test(i)).slice(0, 100);
  if (!sures.length) return [];
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, phone2, address, city, delegation, governorate, total, subtotal, discount, shipping_fee, promo_code, note, package_count, created_at, invoice_number, email, items:order_items(product_name, color_name, size, unit_price, quantity)")
    .in("id", sures)
    .order("created_at");
  return Promise.all(
    (data ?? []).map(async (o) => ({
      ...o,
      codeBarres: await codeBarres(o.order_number),
      qr: await qrCode(`${URL_SITE}/suivi?n=${o.order_number}`),
    })),
  );
}

export const reponsePdf = (buf: Buffer, nom: string) =>
  new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nom}"`, "Cache-Control": "no-store" } });
