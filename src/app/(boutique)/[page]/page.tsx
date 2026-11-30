import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/catalogue";
import { getSettings } from "@/lib/settings";
import { formatTel, normaliserTel } from "@/lib/format";
import { Markdown } from "@/components/ui/Markdown";
import { Zellige } from "@/components/decor/Zellige";

export const revalidate = 60;
// Pages générées à la première visite puis mises en cache (ISR)
export const generateStaticParams = async () => [];
type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPage((await params).page);
  return p ? { title: p.title, description: p.content.replace(/[#*_>\[\]()|-]/g, "").slice(0, 155) || undefined } : {};
}

/** Pages éditables dans l'admin (table pages, en Markdown) : à propos, CGV, livraison, guide des tailles, contact. */
export default async function PageCms({ params }: Props) {
  const { page } = await params;
  const [p, s] = await Promise.all([getPage(page), getSettings()]);
  if (!p) notFound();
  const tel = s.phone && normaliserTel(s.phone);

  return (
    <>
      <header className="grain relative overflow-hidden border-b border-ligne px-4 py-14 text-center">
        <Zellige opacite={0.07} />
        <p className="eyebrow relative">Zied Store</p>
        <h1 className="relative mt-3 text-[clamp(30px,5vw,52px)] font-extrabold uppercase tracking-tight">{p.title}</h1>
      </header>
      <article className="bg-creme px-4 py-12 text-encre lg:py-16">
        <div className="mx-auto max-w-3xl">
          {p.content ? <Markdown>{p.content}</Markdown> : <p className="text-gris">Cette page sera bientôt complétée.</p>}
          {page === "contact" && (
            <ul className="mt-8 grid gap-3 rounded-l bg-white p-6 sm:grid-cols-2">
              {tel && <li><span className="block text-sm text-gris">Téléphone</span><a className="font-semibold" href={`tel:+216${tel}`}>{formatTel(tel)}</a></li>}
              {s.whatsapp && normaliserTel(s.whatsapp) && <li><span className="block text-sm text-gris">WhatsApp</span><a className="font-semibold" href={`https://wa.me/216${normaliserTel(s.whatsapp)}`} target="_blank" rel="noopener noreferrer">{formatTel(s.whatsapp)}</a></li>}
              {s.email && <li><span className="block text-sm text-gris">E-mail</span><a className="font-semibold" href={`mailto:${s.email}`}>{s.email}</a></li>}
              {s.address && <li><span className="block text-sm text-gris">Adresse</span><span className="font-semibold">{s.address}</span></li>}
              {!tel && !s.email && !s.address && !s.whatsapp && <li className="text-gris">Coordonnées à renseigner dans l&apos;admin (Paramètres).</li>}
            </ul>
          )}
        </div>
      </article>
    </>
  );
}
