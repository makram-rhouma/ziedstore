import Image from "next/image";
import Link from "next/link";
import { icons, ArrowRight, Star } from "lucide-react";
import { TitreSection } from "./TitreSection";
import type { Database } from "@/types/database";
import { Zellige } from "@/components/decor/Zellige";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetique } from "@/components/motion/Magnetique";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

const nomIcone = (n: string) => n.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase()) as keyof typeof icons;

export function Avantages({ features }: { features: Row<"features">[] }) {
  if (!features.length) return null;
  return (
    <section aria-label="Nos engagements" className="border-b border-ligne bg-noir-2">
      <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-5 px-4 py-7 lg:grid-cols-4 lg:px-7">
        {features.map((f, k) => {
          const Icone = icons[nomIcone(f.icon)] ?? icons.Sparkles;
          return (
            <Reveal key={f.id} delai={k * 0.08} className="flex items-center gap-3.5">
              <span className="grid size-12 flex-none place-items-center rounded-full border border-or/30 bg-or/5 text-or">
                <Icone className="size-6" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[15px] font-semibold">{f.title}</p>
                {f.subtitle && <p className="text-[13px] text-muet">{f.subtitle}</p>}
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function BannierePromo({ b }: { b: Row<"banners"> | null }) {
  if (!b) return null;
  const image = b.image_url || "/produits/jacket-noir.svg";
  return (
    <section className="bg-creme px-4 pb-18 lg:px-7">
      <Reveal className="grain relative mx-auto grid max-w-[1320px] items-center gap-8 overflow-hidden rounded-l [background:radial-gradient(600px_300px_at_80%_50%,#3A2C12,transparent_70%),#0B0B0C] px-6 py-9 text-white lg:grid-cols-[1fr_auto] lg:px-14 lg:py-14">
        <Zellige opacite={0.07} />
        <div className="relative">
          {b.badge && <p className="eyebrow">{b.badge}</p>}
          {b.title && <p className="text-or text-[clamp(56px,8vw,110px)] font-extrabold leading-[0.9] tracking-tighter">{b.title}</p>}
          {b.subtitle && <p className="mt-3 text-[17px] text-[#CFCFD2]">{b.subtitle}</p>}
          {b.cta_label && (
            <div className="mt-7">
              <Magnetique>
                <Link href={b.cta_href || "/boutique?promo=1"} className="reflet inline-flex h-[52px] items-center gap-2.5 rounded-[12px] bg-or-grad px-7 font-semibold text-[#1A1407]">
                  {b.cta_label} <ArrowRight className="size-[18px]" />
                </Link>
              </Magnetique>
            </div>
          )}
        </div>
        <div className="relative -mt-6 h-48 w-48 justify-self-end lg:mt-0 lg:h-64 lg:w-64">
          <Image src={image} alt="" fill unoptimized={image.endsWith(".svg")} sizes="260px" className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]" />
        </div>
      </Reveal>
    </section>
  );
}

type Avis = { id: string; author_name: string; rating: number; comment: string | null; product: { name: string; slug: string } | null };

export function AvisClients({ avis }: { avis: Avis[] }) {
  if (!avis.length) return null;
  return (
    <section className="relative overflow-hidden bg-noir px-4 py-18 lg:px-7">
      <Zellige opacite={0.05} />
      <div className="relative mx-auto max-w-[1320px]">
        <TitreSection titre="Ils portent Zied" sombre />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {avis.map((a, k) => (
            <Reveal key={a.id} delai={k * 0.08} className="verre rounded-m p-6">
              <div className="flex gap-0.5 text-or" role="img" aria-label={`${a.rating} sur 5`}>
                {Array.from({ length: 5 }, (_, s) => <Star key={s} className={`size-4 ${s < a.rating ? "fill-or" : "opacity-30"}`} aria-hidden="true" />)}
              </div>
              {a.comment && <p className="mt-3 leading-relaxed text-[#DADADC]">« {a.comment} »</p>}
              <p className="mt-4 text-sm font-semibold">{a.author_name}</p>
              {a.product && <Link href={`/produit/${a.product.slug}`} className="text-xs text-muet hover:text-or-clair">{a.product.name}</Link>}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
