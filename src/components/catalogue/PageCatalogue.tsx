import { Suspense } from "react";
import { getCategories, getFacettes, lireFiltres, rechercherProduits } from "@/lib/catalogue";
import Link from "next/link";
import { Zellige } from "@/components/decor/Zellige";
import { supabasePublic } from "@/lib/supabase/public";
import { Filtres } from "./Filtres";
import { ListeInfinie } from "./ListeInfinie";

type SP = Record<string, string | string[] | undefined>;

export async function PageCatalogue({ titre, surTitre, sp, categorie }: { titre: string; surTitre: string; sp: SP; categorie?: string }) {
  const filtres = lireFiltres(sp, categorie);
  const [{ produits, total }, facettes, categories, { data: haut }] = await Promise.all([
    rechercherProduits(filtres), getFacettes(), getCategories(),
    supabasePublic.from("banners").select("title, subtitle, cta_label, cta_href").eq("placement", "haut_boutique").order("position").limit(1),
  ]);
  const bandeau = haut?.[0];
  const params = Object.fromEntries(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])));

  return (
    <>
      <header className="grain relative overflow-hidden border-b border-ligne px-4 py-12 text-center lg:py-16">
        <Zellige opacite={0.07} />
        <p className="eyebrow relative">{surTitre}</p>
        <h1 className="relative mt-3 text-[clamp(32px,5vw,56px)] font-extrabold uppercase tracking-tight">
          {titre.split(" ").slice(0, -1).join(" ")} <span className="text-or">{titre.split(" ").at(-1)}</span>
        </h1>
      </header>
      {bandeau?.title && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-or-grad px-4 py-3 text-center text-sm font-semibold text-[#1A1407]">
          <span>{bandeau.title}{bandeau.subtitle && <span className="font-normal"> — {bandeau.subtitle}</span>}</span>
          {bandeau.cta_label && <Link href={bandeau.cta_href || "/boutique?promo=1"} className="underline underline-offset-4">{bandeau.cta_label}</Link>}
        </div>
      )}
      <section className="min-h-[60vh] bg-creme px-4 py-8 text-encre lg:px-7 lg:py-12">
        <div className="mx-auto max-w-[1320px]">
          <Suspense>
            <Filtres facettes={facettes} categories={categories} total={total} categorieFixe={categorie} />
          </Suspense>
          <ListeInfinie key={JSON.stringify(params)} initiaux={produits} total={total} params={params} categorie={categorie} />
        </div>
      </section>
    </>
  );
}
