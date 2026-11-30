import { renderToBuffer } from "@react-pdf/renderer";
import { DocFacture } from "@/lib/pdf/documents";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/supabase/server";
import { chargerCommandesPdf, reponsePdf } from "../../charger";

export const dynamic = "force-dynamic";

/** GET /admin/pdf/facture/[id] : attribue le numéro FZS-AAAA-xxxxx (une seule fois) puis génère la facture. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await requireAdmin();
    const { data: o } = await supabase.from("orders").select("status").eq("id", id).maybeSingle();
    if (!o) return new Response("Commande introuvable.", { status: 404 });
    if (["nouvelle", "injoignable", "annulee"].includes(o.status)) return new Response("Facture disponible après confirmation.", { status: 409 });
    const { error } = await supabase.rpc("assign_invoice_number", { p_order_id: id });
    if (error) return new Response(error.message, { status: 500 });
    const [c] = await chargerCommandesPdf([id]);
    const buf = await renderToBuffer(<DocFacture c={c} boutique={await getSettings()} />);
    return reponsePdf(buf, `facture-${c.invoice_number}.pdf`);
  } catch {
    return new Response("Accès refusé.", { status: 403 });
  }
}
