import { renderToBuffer } from "@react-pdf/renderer";
import { DocBordereaux } from "@/lib/pdf/documents";
import { getSettings } from "@/lib/settings";
import { chargerCommandesPdf, reponsePdf } from "../charger";

export const dynamic = "force-dynamic";

/** GET /admin/pdf/bordereaux?ids=a,b,c&format=a6|a4 */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  try {
    const commandes = await chargerCommandesPdf((p.get("ids") ?? "").split(","));
    if (!commandes.length) return new Response("Aucune commande.", { status: 404 });
    const buf = await renderToBuffer(<DocBordereaux commandes={commandes} boutique={await getSettings()} format={p.get("format") === "a4" ? "a4" : "a6"} />);
    return reponsePdf(buf, `bordereaux-${new Date().toISOString().slice(0, 10)}.pdf`);
  } catch {
    return new Response("Accès refusé.", { status: 403 });
  }
}
