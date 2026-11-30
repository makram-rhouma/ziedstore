import { createClient } from "@/lib/supabase/server";

/** Champs nécessaires à une carte produit. */
const SELECT_CARTE = `id, name, slug, price, compare_at_price, gender, is_featured, created_at,
  category:categories(slug, name),
  images:product_images(url, color_name, position),
  variants:product_variants(id, color_name, color_hex, size, stock)`;

export type ProduitCarte = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  gender: string | null;
  is_featured: boolean;
  created_at: string;
  category: { slug: string; name: string } | null;
  images: { url: string; color_name: string | null; position: number }[];
  variants: { id: string; color_name: string; color_hex: string; size: string; stock: number }[];
};

function trier(p: ProduitCarte): ProduitCarte {
  return { ...p, images: [...p.images].sort((a, b) => a.position - b.position) };
}

export async function getProduitsCartes(opts: { limite?: number; vedette?: boolean } = {}): Promise<ProduitCarte[]> {
  const supabase = await createClient();
  let q = supabase.from("products").select(SELECT_CARTE).eq("is_published", true).order("created_at", { ascending: false });
  if (opts.vedette) q = q.eq("is_featured", true);
  const { data, error } = await q.limit(opts.limite ?? 8);
  if (error) throw new Error(error.message);
  return (data as unknown as ProduitCarte[]).map(trier);
}

/** Contenu CMS de l'accueil, lu en parallèle. Les règles RLS filtrent actif / dates. */
export async function getAccueil() {
  const supabase = await createClient();
  const [slides, features, categories, banners, avis] = await Promise.all([
    supabase.from("hero_slides").select("*").order("position"),
    supabase.from("features").select("*").order("position"),
    supabase.from("categories").select("*").order("position"),
    supabase.from("banners").select("*").eq("placement", "promo_accueil").order("position").limit(1),
    supabase.from("reviews").select("id, author_name, rating, comment, created_at, product:products(name, slug)").order("created_at", { ascending: false }).limit(6),
  ]);
  return {
    slides: slides.data ?? [],
    features: features.data ?? [],
    categories: categories.data ?? [],
    promo: banners.data?.[0] ?? null,
    avis: avis.data ?? [],
  };
}

/** Illustration de secours tant qu'il n'y a pas de vraie photo. */
export const IMAGE_CATEGORIE: Record<string, string> = {
  homme: "/produits/hoodie-noir.svg",
  femme: "/produits/tshirt-beige.svg",
  accessoires: "/produits/cap-noir.svg",
  chaussures: "/produits/sneaker-blanc.svg",
  vestes: "/produits/jacket-noir.svg",
  pantalons: "/produits/pants-noir.svg",
};
