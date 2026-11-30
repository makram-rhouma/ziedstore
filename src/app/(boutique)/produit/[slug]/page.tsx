import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { getPage, getProduit, getSimilaires } from "@/lib/catalogue";
import { getSettings } from "@/lib/settings";
import { formatPrix } from "@/lib/format";
import { FicheProduit } from "@/components/produit/FicheProduit";
import { GrilleProduits } from "@/components/accueil/GrilleProduits";
import { TitreSection } from "@/components/accueil/TitreSection";
import { Markdown } from "@/components/ui/Markdown";

export const revalidate = 60;
// Pages générées à la première visite puis mises en cache (ISR)
export const generateStaticParams = async () => [];
type Props = { params: Promise<{ slug: string }> };

const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zied-store.netlify.app";
const absolue = (u: string) => (u.startsWith("http") ? u : `${URL_SITE}${u}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduit((await params).slug);
  if (!p) return {};
  const description = (p.description ?? `${p.name} — ${formatPrix(p.price)}, paiement à la livraison partout en Tunisie.`).slice(0, 160);
  const image = p.images[0]?.url;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/produit/${p.slug}` },
    openGraph: { title: p.name, description, type: "website", images: image && !image.endsWith(".svg") ? [{ url: absolue(image) }] : undefined },
  };
}

function Accordeon({ titre, children, ouvert = false }: { titre: string; children: React.ReactNode; ouvert?: boolean }) {
  return (
    <details open={ouvert} className="group border-b border-black/10">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {titre}
        <ChevronRight className="size-5 transition-transform group-open:rotate-90" aria-hidden="true" />
      </summary>
      <div className="pb-5 text-[15px] text-[#3A3A3E]">{children}</div>
    </details>
  );
}

export default async function PageProduit({ params }: Props) {
  const { slug } = await params;
  const p = await getProduit(slug);
  if (!p) notFound();
  const [s, similaires, guide] = await Promise.all([getSettings(), getSimilaires(p.category?.slug, p.id), getPage("guide-tailles")]);

  const avis = p.reviews.sort((a, b) => b.created_at.localeCompare(a.created_at));
  const moyenne = avis.length ? avis.reduce((n, a) => n + a.rating, 0) / avis.length : 0;
  const enStock = p.variants.some((v) => v.stock > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description ?? undefined,
    sku: p.id,
    image: p.images.map((i) => absolue(i.url)),
    brand: { "@type": "Brand", name: s.store_name },
    category: p.category?.name,
    offers: {
      "@type": "Offer",
      url: `${URL_SITE}/produit/${p.slug}`,
      priceCurrency: "TND",
      price: Number(p.price).toFixed(3),
      availability: enStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(avis.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: moyenne.toFixed(1), reviewCount: avis.length } } : {}),
  };

  return (
    <div className="bg-creme text-encre">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-[1320px] px-4 py-6 lg:px-7 lg:py-10">
        <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-gris">
          <Link href="/" className="hover:text-encre">Accueil</Link><ChevronRight className="size-3.5" />
          {p.category && <><Link href={`/categorie/${p.category.slug}`} className="hover:text-encre">{p.category.name}</Link><ChevronRight className="size-3.5" /></>}
          <span aria-current="page" className="text-encre">{p.name}</span>
        </nav>

        <FicheProduit
          p={p}
          seuilStock={s.low_stock_threshold}
          guideTailles={guide?.content ? <Markdown>{guide.content}</Markdown> : <p className="text-gris">Le guide des tailles arrive bientôt. Besoin d&apos;aide ? Écrivez-nous sur WhatsApp.</p>}
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div className="lg:col-start-2">
            {p.description && <Accordeon titre="Description" ouvert><p className="whitespace-pre-line">{p.description}</p></Accordeon>}
            {p.details && <Accordeon titre="Composition & entretien"><p className="whitespace-pre-line">{p.details}</p></Accordeon>}
            <Accordeon titre="Livraison & paiement">
              <ul className="list-disc space-y-1 pl-5">
                <li>Livraison par {s.carrier_name} dans les 24 gouvernorats.</li>
                <li>Frais : {formatPrix(s.shipping_fee)}, offerts dès {formatPrix(s.free_shipping_threshold)} d&apos;achat.</li>
                <li>Paiement en espèces à la livraison. Notre équipe vous appelle pour confirmer la commande.</li>
              </ul>
            </Accordeon>
            <Accordeon titre="Échanges & retours">
              <p>Échange possible sous {s.return_days} jours, article non porté et avec son étiquette. <Link href="/livraison-retours" className="font-semibold underline underline-offset-4">En savoir plus</Link></p>
            </Accordeon>
          </div>
        </div>
      </div>

      <section className="border-t border-black/10 px-4 py-12 lg:px-7" aria-labelledby="titre-avis">
        <div className="mx-auto max-w-[1320px]">
          <h2 id="titre-avis" className="text-2xl font-bold">Avis clients</h2>
          {avis.length ? (
            <>
              <p className="mt-2 flex items-center gap-2 text-gris">
                <span className="flex text-or-fonce" aria-hidden="true">{Array.from({ length: 5 }, (_, k) => <Star key={k} className={`size-4 ${k < Math.round(moyenne) ? "fill-current" : "opacity-30"}`} />)}</span>
                {moyenne.toFixed(1)} sur 5 · {avis.length} avis
              </p>
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {avis.map((a) => (
                  <li key={a.id} className="rounded-m bg-white p-5">
                    <p className="flex text-or-fonce" aria-label={`${a.rating} sur 5`}>{Array.from({ length: 5 }, (_, k) => <Star key={k} aria-hidden="true" className={`size-4 ${k < a.rating ? "fill-current" : "opacity-30"}`} />)}</p>
                    {a.comment && <p className="mt-2">{a.comment}</p>}
                    <p className="mt-3 text-sm font-semibold">{a.author_name} <span className="font-normal text-gris">· {new Date(a.created_at).toLocaleDateString("fr-TN")}</span></p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-gris">Pas encore d&apos;avis. Vous avez acheté cet article ? <Link href="/compte" className="font-semibold text-encre underline underline-offset-4">Connectez-vous</Link> pour donner le vôtre.</p>
          )}
        </div>
      </section>

      {similaires.length > 0 && (
        <section className="px-4 pb-16 lg:px-7">
          <div className="mx-auto max-w-[1320px]">
            <TitreSection titre="Vous aimerez aussi" lien={p.category ? `/categorie/${p.category.slug}` : "/boutique"} />
            <GrilleProduits produits={similaires} />
          </div>
        </section>
      )}
    </div>
  );
}
