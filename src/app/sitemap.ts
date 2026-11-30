import type { MetadataRoute } from "next";
import { supabasePublic } from "@/lib/supabase/public";

const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zied-store.netlify.app";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data: produits }, { data: categories }, { data: pages }] = await Promise.all([
    supabasePublic.from("products").select("slug, updated_at").eq("is_published", true),
    supabasePublic.from("categories").select("slug"),
    supabasePublic.from("pages").select("slug, updated_at"),
  ]);
  return [
    { url: URL_SITE, changeFrequency: "daily", priority: 1 },
    { url: `${URL_SITE}/boutique`, changeFrequency: "daily", priority: 0.9 },
    ...(categories ?? []).map((c) => ({ url: `${URL_SITE}/categorie/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...(produits ?? []).map((p) => ({ url: `${URL_SITE}/produit/${p.slug}`, lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...(pages ?? []).map((p) => ({ url: `${URL_SITE}/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
