"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { TitreSection } from "./TitreSection";

type Cat = { id: string; name: string; slug: string; image: string };

/** Desktop : bande horizontale liée au scroll (section épinglée). Mobile : défilement natif avec aimantation. */
export function Categories({ categories }: { categories: Cat[] }) {
  const zone = useRef<HTMLDivElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const [debord, setDebord] = useState(0);
  const { scrollYProgress } = useScroll({ target: zone, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -debord]);

  useEffect(() => {
    const mesurer = () => setDebord(Math.max(0, (piste.current?.scrollWidth ?? 0) - (piste.current?.parentElement?.clientWidth ?? 0)));
    mesurer();
    addEventListener("resize", mesurer);
    return () => removeEventListener("resize", mesurer);
  }, []);

  if (!categories.length) return null;
  const carte = (c: Cat) => (
    <Link key={c.id} href={`/categorie/${c.slug}`}
      className="group relative flex w-[42vw] flex-none snap-start flex-col items-center gap-3 rounded-m bg-carte p-4 transition-transform duration-300 hover:-translate-y-1 sm:w-[30vw] lg:w-[300px] lg:p-6">
      <span className="relative aspect-square w-full">
        <Image src={c.image} alt="" fill unoptimized={c.image.endsWith(".svg")} sizes="(min-width:1024px) 300px, 42vw" className="object-contain transition-transform duration-500 group-hover:scale-105" />
      </span>
      <span className="text-[15px] font-semibold text-encre">{c.name}</span>
    </Link>
  );

  return (
    <section id="categories" className="bg-creme">
      {/* Desktop : la hauteur de la zone règle la longueur du défilement horizontal */}
      <div ref={zone} className="relative hidden lg:block" style={{ height: `calc(100vh + ${debord}px)` }}>
        <div className="sticky top-[84px] flex h-[calc(100vh-84px)] flex-col justify-center overflow-hidden">
          <div className="mx-auto w-full max-w-[1320px] px-7">
            <TitreSection titre="Nos catégories" lien="/boutique" libelle="Voir toutes" />
            <motion.div ref={piste} style={{ x }} className="flex gap-5">
              {categories.map(carte)}
            </motion.div>
          </div>
        </div>
      </div>
      <div className="px-4 py-11 lg:hidden">
        <TitreSection titre="Nos catégories" lien="/boutique" libelle="Voir toutes" />
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">{categories.map(carte)}</div>
      </div>
    </section>
  );
}
