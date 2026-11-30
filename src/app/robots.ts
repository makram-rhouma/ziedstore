import type { MetadataRoute } from "next";

const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zied-store.netlify.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/compte", "/commande", "/panier", "/connexion", "/recherche"] }],
    sitemap: `${URL_SITE}/sitemap.xml`,
    host: URL_SITE,
  };
}
