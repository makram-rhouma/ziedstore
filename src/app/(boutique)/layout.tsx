import { getSettings } from "@/lib/settings";
import { BarreAnnonce } from "@/components/layout/BarreAnnonce";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TabBar } from "@/components/layout/TabBar";
import { WhatsApp } from "@/components/layout/WhatsApp";
import { Intro } from "@/components/accueil/Intro";
import { Curseur } from "@/components/motion/Curseur";
import { FinTransition } from "@/lib/transition-vue";

export default async function LayoutBoutique({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const logo = s.logo_url || "/logo/zied-store-logo-compact-clair.svg";
  return (
    <>
      <a href="#contenu" className="sr-only z-50 rounded-s bg-or px-4 py-2 text-encre focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Aller au contenu
      </a>
      <BarreAnnonce s={s} />
      <Header logo={logo} />
      <main id="contenu">{children}</main>
      <Footer s={s} logo={logo} />
      <TabBar />
      <WhatsApp numero={s.whatsapp} />
      <Curseur />
      <Intro />
      <FinTransition />
    </>
  );
}
