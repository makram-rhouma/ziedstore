import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { Onglets } from "@/components/admin/Onglets";
import { Slides } from "@/components/admin/contenu/Slides";
import { Bannieres } from "@/components/admin/contenu/Bannieres";
import { Avantages, Identite, Pages } from "@/components/admin/contenu/Divers";

export const metadata: Metadata = { title: "Contenu du site" };

export default async function Contenu({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { onglet = "slides" } = await searchParams;
  const supabase = await requireAdmin();
  const [slides, bannieres, features, pages, s] = await Promise.all([
    supabase.from("hero_slides").select("*").order("position"),
    supabase.from("banners").select("*").order("placement").order("position"),
    supabase.from("features").select("*").order("position"),
    supabase.from("pages").select("slug, title, content").order("slug"),
    supabase.from("store_settings").select("announcement, theme_event, logo_url, favicon_url").eq("id", 1).single(),
  ]);

  return (
    <>
      <EnTete titre="Contenu du site" sous="Modifiez tout, sans développeur" />
      <Onglets base="/admin/contenu" actif={onglet} onglets={[["slides", "Slides du hero"], ["bannieres", "Bannières & pop-up"], ["avantages", "Avantages"], ["identite", "Annonce, thème, logo"], ["pages", "Pages"]]} />
      <div className="verre mx-4 rounded-m p-4 sm:p-5 lg:mx-8">
        {onglet === "bannieres" ? <Bannieres bannieres={bannieres.data ?? []} />
          : onglet === "avantages" ? <Avantages initiaux={features.data ?? []} />
          : onglet === "identite" && s.data ? <Identite s={s.data} />
          : onglet === "pages" ? <Pages pages={pages.data ?? []} />
          : <Slides initiales={slides.data ?? []} />}
      </div>
    </>
  );
}
