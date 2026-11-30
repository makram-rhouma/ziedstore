import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, PhoneCall } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/server";
import { kpis, parGouvernorat, serie, type CommandeStat } from "@/lib/admin/indicateurs";
import { formatPrix } from "@/lib/format";
import { EnTete } from "@/components/admin/EnTete";
import { Pastille } from "@/components/admin/commandes/Pastille";
import { CarteGouvernorats, CourbeVentes, Ticker } from "@/components/admin/tableau/Graphiques";
import { TirerPourRafraichir } from "@/components/admin/TirerPourRafraichir";

export const metadata: Metadata = { title: "Tableau de bord" };

// Du nord au sud, pour une lecture « géographique » de la carte de chaleur
const ORDRE = ["Bizerte", "Ariana", "Tunis", "La Manouba", "Ben Arous", "Nabeul", "Béja", "Jendouba", "Zaghouan", "Le Kef", "Siliana", "Sousse", "Monastir", "Kairouan", "Mahdia", "Kasserine", "Sidi Bouzid", "Sfax", "Gafsa", "Tozeur", "Gabès", "Kébili", "Médenine", "Tataouine"];

const Carte = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <section className={`verre rounded-m p-4 sm:p-5 ${className}`}>{children}</section>;

export default async function TableauDeBord() {
  const supabase = await requireAdmin();
  const depuis = new Date(Date.now() - 365 * 864e5).toISOString();
  const depuis30 = new Date(Date.now() - 30 * 864e5).toISOString();
  // shortcut: agrégats calculés en JS sur ≤ 5000 commandes/an ; passer à une vue SQL au-delà
  const [{ data: cmd }, { data: items }, { data: s }, { data: dernieres }] = await Promise.all([
    supabase.from("orders").select("status, total, created_at, governorate, phone").gte("created_at", depuis).limit(5000),
    supabase.from("order_items").select("product_name, quantity, order:orders!inner(status, created_at)").gte("order.created_at", depuis30).not("order.status", "in", "(annulee,retournee)").limit(5000),
    supabase.from("store_settings").select("low_stock_threshold").eq("id", 1).single(),
    supabase.from("orders").select("id, order_number, customer_name, total, status, created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const commandes = (cmd ?? []) as CommandeStat[];
  const recent = commandes.filter((c) => c.created_at >= depuis30);
  const k = kpis(recent);
  const aAppeler = commandes.filter((c) => c.status === "nouvelle" || c.status === "injoignable").length;
  const g = parGouvernorat(recent);
  const top = [...(items ?? []).reduce((m, i) => m.set(i.product_name, (m.get(i.product_name) ?? 0) + i.quantity), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const seuil = s?.low_stock_threshold ?? 3;
  const { data: faibles } = await supabase.from("product_variants").select("id, color_name, size, stock, product:products(id, name)").lte("stock", seuil).order("stock").limit(8);

  const tuiles = [
    { label: "Chiffre d'affaires encaissé", v: k.ca, f: "prix" as const },
    { label: "Commandes", v: k.commandes, f: "nombre" as const },
    { label: "Taux de confirmation", v: k.tauxConfirmation, f: "pourcent" as const },
    { label: "Taux de retour", v: k.tauxRetour, f: "pourcent" as const },
    { label: "Panier moyen", v: k.panierMoyen, f: "prix" as const },
    { label: "Clients", v: k.clients, f: "nombre" as const },
  ];

  return (
    <TirerPourRafraichir>
      <EnTete titre="Tableau de bord" sous="Ahla w sahla · 30 derniers jours" />
      <div className="grid gap-4 px-4 lg:px-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {tuiles.map((t, i) => (
            <div key={t.label} style={{ animationDelay: `${i * 60}ms` }} className={`animate-[apparaitre_.5s_both] rounded-m p-4 ${i === 0 ? "bg-or-grad text-[#1A1407]" : "verre"}`}>
              <p className={`text-xs ${i === 0 ? "text-[#1A1407]/70" : "text-muet"}`}>{t.label}</p>
              <p className="mt-1 text-xl font-extrabold tracking-tight lg:text-2xl"><Ticker valeur={t.v} format={t.f} /></p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
          <Carte className="min-h-[340px]"><CourbeVentes series={{ "7j": serie(commandes, "7j"), "30j": serie(commandes, "30j"), "12m": serie(commandes, "12m") }} /></Carte>
          <div className="grid gap-4">
            <Link href="/admin/a-appeler" className="verre flex items-center gap-4 rounded-m p-5 transition hover:border-or/40">
              <span className="grid size-12 place-items-center rounded-full bg-or-grad text-[#1A1407]"><PhoneCall /></span>
              <span><b className="block text-3xl"><Ticker valeur={aAppeler} /></b><span className="text-sm text-muet">commande(s) à appeler</span></span>
            </Link>
            <Carte>
              <h2 className="mb-3 flex items-center gap-2 font-semibold"><AlertTriangle className="size-4 text-amber-400" /> Stock faible (≤ {seuil})</h2>
              {faibles?.length ? (
                <ul className="flex flex-col gap-1.5 text-sm">
                  {faibles.map((v) => (
                    <li key={v.id}><Link href={`/admin/produits/${v.product?.id}`} className="flex justify-between gap-2 hover:text-or-clair"><span className="truncate">{v.product?.name} · {v.color_name}/{v.size}</span><b className={v.stock === 0 ? "text-[#ff8a73]" : "text-amber-300"}>{v.stock}</b></Link></li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muet">Rien à signaler.</p>}
            </Carte>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <Carte>
            <h2 className="mb-3 font-semibold">Top produits (30 j)</h2>
            {top.length ? (
              <ol className="flex flex-col gap-3">
                {top.map(([nom, q], i) => (
                  <li key={nom} className="text-sm">
                    <div className="mb-1 flex justify-between"><span className="truncate">{nom}</span><span className="text-muet">{q} vendu(s)</span></div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-noir-3"><div className="h-full origin-left animate-[croitre_1s_both] rounded-full bg-or-grad" style={{ width: `${(q / top[0][1]) * 100}%`, animationDelay: `${i * 100}ms` }} /></div>
                  </li>
                ))}
              </ol>
            ) : <p className="text-sm text-muet">Pas encore de ventes.</p>}
          </Carte>
          <Carte>
            <h2 className="mb-3 font-semibold">Commandes par gouvernorat (30 j)</h2>
            <CarteGouvernorats valeurs={ORDRE.map((n) => [n, g.get(n) ?? 0])} />
          </Carte>
          <Carte>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Dernières commandes</h2><Link href="/admin/commandes" className="text-xs text-or-clair">Tout voir</Link></div>
            <ul className="flex flex-col divide-y divide-ligne">
              {(dernieres ?? []).map((c) => (
                <li key={c.id}><Link href={`/admin/commandes/${c.id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-or-clair">
                  <span className="min-w-0"><b className="font-titre tracking-wider">{c.order_number}</b><span className="block truncate text-xs text-muet">{c.customer_name}</span></span>
                  <span className="text-right"><span className="block font-semibold">{formatPrix(Number(c.total))}</span><Pastille statut={c.status} /></span>
                </Link></li>
              ))}
              {!dernieres?.length && <li className="py-2 text-sm text-muet">Aucune commande.</li>}
            </ul>
          </Carte>
        </div>
      </div>
    </TirerPourRafraichir>
  );
}
