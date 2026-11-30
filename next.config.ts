import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Métadonnées toujours dans <head> : même HTML pour navigateurs et robots (évite un écart d'hydratation via le cache CDN)
  htmlLimitedBots: /.*/,
  serverExternalPackages: ["@react-pdf/renderer", "pdfkit", "bwip-js"],
  // pdfkit charge ses polices standard (Helvetica…) par un require dynamique : à inclure dans la fonction serveur
  outputFileTracingIncludes: {
    "/*": ["node_modules/pdfkit/js/standard-fonts/**/*", "node_modules/pdfkit/js/data/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "nurxmccrllrqmcukgwls.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
