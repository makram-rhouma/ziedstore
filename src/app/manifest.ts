import type { MetadataRoute } from "next";

/** PWA installable (icône du logo, thème noir et or). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zied Store — Wear the best",
    short_name: "Zied Store",
    description: "Mode premium en Tunisie. Paiement à la livraison partout en Tunisie.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0B0C",
    theme_color: "#0B0B0C",
    lang: "fr-TN",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Boutique", url: "/boutique" },
      { name: "Suivi de commande", url: "/suivi" },
    ],
  };
}
