import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { supabasePublic } from "@/lib/supabase/public";
import { BarreAnnonce } from "@/components/layout/BarreAnnonce";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TabBar } from "@/components/layout/TabBar";
import { WhatsApp } from "@/components/layout/WhatsApp";
import { Intro } from "@/components/accueil/Intro";
import { FinTransition } from "@/lib/transition-vue";
import { Differes } from "@/components/layout/Differes";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return s.favicon_url ? { icons: { icon: s.favicon_url, apple: s.favicon_url } } : {};
}

export default async function LayoutBoutique({ children }: { children: React.ReactNode }) {
  const [s, { data: bannieres }] = await Promise.all([
    getSettings(),
    // RLS : seules les bannières actives et dans leurs dates sont renvoyées
    supabasePublic.from("banners").select("id, placement, title, subtitle, badge, cta_label, cta_href, image_url").in("placement", ["popup", "annonce"]).order("position"),
  ]);
  const popup = bannieres?.find((b) => b.placement === "popup");
  const annonce = bannieres?.find((b) => b.placement === "annonce");
  const logo = s.logo_url || "/logo/zied-store-logo-compact-clair.svg";
  return (
    <>
      <a href="#contenu" className="sr-only z-50 rounded-s bg-or px-4 py-2 text-encre focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Aller au contenu
      </a>
      <BarreAnnonce s={annonce?.title ? { ...s, announcement: annonce.title } : s} />
      <Header logo={logo} />
      <main id="contenu">{children}</main>
      <Footer s={s} logo={logo} />
      <TabBar />
      <WhatsApp numero={s.whatsapp} />
      <Intro />
      <FinTransition />
      <Differes tarifs={{ seuil: Number(s.free_shipping_threshold), frais: Number(s.shipping_fee) }} popup={popup ?? null} />
    </>
  );
}
