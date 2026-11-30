import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/motion/Providers";

const montserrat = localFont({
  src: "../fonts/Montserrat-Variable.ttf",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});
const cinzel = localFont({
  src: "../fonts/Cinzel-Variable.ttf",
  weight: "400 900",
  variable: "--font-cinzel",
  display: "swap",
});
const greatVibes = localFont({
  src: "../fonts/GreatVibes-Regular.ttf",
  variable: "--font-great-vibes",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Zied Store — Wear the best", template: "%s · Zied Store" },
  description: "Boutique de mode premium en Tunisie. Paiement à la livraison partout en Tunisie.",
};

export const viewport: Viewport = { themeColor: "#0B0B0C" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${montserrat.variable} ${cinzel.variable} ${greatVibes.variable}`} suppressHydrationWarning>
      <head>
        {/* Masque l'intro avant le premier rendu si déjà vue ou si reduced-motion */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("zs-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("sans-intro")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
