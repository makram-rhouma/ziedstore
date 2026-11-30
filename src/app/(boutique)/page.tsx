import { getAccueil, getMeilleuresVentes, getProduitsCartes, IMAGE_CATEGORIE } from "@/lib/catalogue";
import { getSettings } from "@/lib/settings";
import { Hero } from "@/components/accueil/Hero";
import { Avantages, AvisClients, BannierePromo } from "@/components/accueil/Sections";
import { TitreSection } from "@/components/accueil/TitreSection";
import { Categories } from "@/components/accueil/Categories";
import { GrilleProduits } from "@/components/accueil/GrilleProduits";
import { Compteurs } from "@/components/accueil/Compteurs";
import { Separateur } from "@/components/decor/Zellige";

export const revalidate = 60; // le contenu CMS se met à jour en moins d'une minute

export default async function Accueil() {
  const [cms, nouveautes, vedettes, s] = await Promise.all([
    getAccueil(),
    getProduitsCartes({ limite: 8 }),
    getMeilleuresVentes(4),
    getSettings(),
  ]);

  return (
    <>
      <Hero slides={cms.slides} theme={s.theme_event} />
      <Avantages features={cms.features} />

      <Categories categories={cms.categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, image: c.image_url || IMAGE_CATEGORIE[c.slug] || "/produits/hoodie-noir.svg" }))} />

      <section id="nouveautes" className="bg-creme px-4 py-12 lg:px-7 lg:py-18">
        <div className="mx-auto max-w-[1320px]">
          <TitreSection titre="Nouveautés" lien="/boutique?tri=nouveautes" />
          <GrilleProduits produits={nouveautes} filtres />
        </div>
      </section>

      <Compteurs
        items={[
          { valeur: 24, libelle: "gouvernorats livrés" },
          { valeur: 100, suffixe: " %", libelle: "paiement à la livraison" },
          { valeur: s.return_days, suffixe: " j", libelle: "pour échanger" },
          { valeur: Number(s.free_shipping_threshold), suffixe: " DT", libelle: "livraison offerte dès" },
        ]}
      />

      <BannierePromo b={cms.promo} />

      {vedettes.length > 0 && (
        <section className="bg-creme px-4 pb-18 lg:px-7">
          <div className="mx-auto max-w-[1320px]">
            <Separateur className="mb-12" />
            <TitreSection titre="Meilleures ventes" lien="/boutique" />
            <GrilleProduits produits={vedettes} />
          </div>
        </section>
      )}

      <AvisClients avis={cms.avis} />
    </>
  );
}
