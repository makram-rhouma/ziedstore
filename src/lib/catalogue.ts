import { cache } from "react";
import { supabasePublic as supabase } from "@/lib/supabase/public";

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

const trier = (p: ProduitCarte): ProduitCarte => ({ ...p, images: [...p.images].sort((a, b) => a.position - b.position) });

export async function getProduitsCartes(opts: { limite?: number; vedette?: boolean } = {}): Promise<ProduitCarte[]> {
  let q = supabase.from("products").select(SELECT_CARTE).eq("is_published", true).order("created_at", { ascending: false });
  if (opts.vedette) q = q.eq("is_featured", true);
  const { data, error } = await q.limit(opts.limite ?? 8);
  if (error) throw new Error(error.message);
  return (data as unknown as ProduitCarte[]).map(trier);
}

export async function getProduitsParIds(ids: string[]): Promise<ProduitCarte[]> {
  const { data } = await supabase.from("products").select(SELECT_CARTE).eq("is_published", true).in("id", ids);
  return (data as unknown as ProduitCarte[]).map(trier);
}

/** Meilleures ventes réelles ; à défaut (boutique neuve), les produits mis en avant. */
export async function getMeilleuresVentes(limite = 4): Promise<ProduitCarte[]> {
  const { data: top } = await supabase.rpc("meilleures_ventes", { p_limit: limite });
  if (!top?.length) return getProduitsCartes({ limite, vedette: true });
  const ids = top.map((t) => t.product_id);
  const { data } = await supabase.from("products").select(SELECT_CARTE).in("id", ids);
  return (data as unknown as ProduitCarte[]).map(trier).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

// ---------- Catalogue filtré ----------
import { PAR_PAGE, TRIS, type Tri } from "@/lib/catalogue-constantes";
export { PAR_PAGE, TRIS, type Tri };

export type Filtres = {
  categorie?: string;
  genre?: string;
  tailles?: string[];
  couleurs?: string[];
  prixMin?: number;
  prixMax?: number;
  promo?: boolean;
  q?: string;
  tri?: Tri;
};

/** Lit les filtres depuis les paramètres d'URL (valeurs non fiables : on borne tout). */
export function lireFiltres(sp: Record<string, string | string[] | undefined>, categorie?: string): Filtres {
  const un = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) || undefined;
  const liste = (k: string) => un(k)?.split(",").filter(Boolean).slice(0, 20);
  const nombre = (k: string) => (un(k) && Number.isFinite(Number(un(k))) ? Number(un(k)) : undefined);
  const tri = un("tri");
  return {
    categorie: categorie ?? un("categorie"),
    genre: ["homme", "femme", "unisexe"].includes(un("genre") ?? "") ? un("genre") : undefined,
    tailles: liste("tailles"),
    couleurs: liste("couleurs"),
    prixMin: nombre("min"),
    prixMax: nombre("max"),
    promo: un("promo") === "1",
    q: un("q")?.slice(0, 80),
    tri: tri && tri in TRIS ? (tri as Tri) : "nouveautes",
  };
}

export async function rechercherProduits(f: Filtres, page = 0): Promise<{ produits: ProduitCarte[]; total: number }> {
  let ids: string[] | null = null;
  if (f.tailles?.length || f.couleurs?.length) {
    let v = supabase.from("product_variants").select("product_id").gt("stock", 0);
    if (f.tailles?.length) v = v.in("size", f.tailles);
    if (f.couleurs?.length) v = v.in("color_name", f.couleurs);
    const { data } = await v.limit(1000);
    ids = [...new Set((data ?? []).map((r) => r.product_id))];
    if (!ids.length) return { produits: [], total: 0 };
  }

  let q = supabase.from("products").select(SELECT_CARTE, { count: "exact" }).eq("is_published", true);
  if (f.categorie) {
    const { data: cat } = await supabase.from("categories").select("id").eq("slug", f.categorie).maybeSingle();
    if (!cat) return { produits: [], total: 0 };
    q = q.eq("category_id", cat.id);
  }
  if (ids) q = q.in("id", ids);
  if (f.genre) q = q.in("gender", [f.genre, "unisexe"]);
  if (f.prixMin != null) q = q.gte("price", f.prixMin);
  if (f.prixMax != null) q = q.lte("price", f.prixMax);
  if (f.promo) q = q.not("compare_at_price", "is", null);
  if (f.q) q = q.ilike("name", `%${f.q.replace(/[%_,()]/g, " ")}%`);

  if (f.tri === "prix-asc") q = q.order("price", { ascending: true });
  else if (f.tri === "prix-desc") q = q.order("price", { ascending: false });
  else if (f.tri === "populaires") q = q.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
  else q = q.order("created_at", { ascending: false });

  const { data, count, error } = await q.range(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE - 1);
  if (error) throw new Error(error.message);
  return { produits: (data as unknown as ProduitCarte[]).map(trier), total: count ?? 0 };
}

/** Tailles, couleurs et fourchette de prix disponibles (pour les filtres). */
export const getFacettes = cache(async () => {
  const [{ data: v }, { data: p }] = await Promise.all([
    supabase.from("product_variants").select("size, color_name, color_hex").limit(2000),
    supabase.from("products").select("price").eq("is_published", true).order("price", { ascending: false }).limit(1),
  ]);
  const ordre = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
  const tailles = [...new Set((v ?? []).map((x) => x.size))].sort((a, b) => {
    const ia = ordre.indexOf(a), ib = ordre.indexOf(b);
    return ia >= 0 && ib >= 0 ? ia - ib : a.localeCompare(b, "fr", { numeric: true });
  });
  const couleurs = [...new Map((v ?? []).map((x) => [x.color_name, x.color_hex]))];
  return { tailles, couleurs, prixMax: Math.ceil(Number(p?.[0]?.price ?? 500) / 10) * 10 };
});

// ---------- Fiche produit ----------
export const getProduit = cache(async (slug: string) => {
  const { data } = await supabase
    .from("products")
    .select(`*, category:categories(slug, name),
      images:product_images(url, color_name, position),
      variants:product_variants(id, color_name, color_hex, size, stock),
      reviews(id, author_name, rating, comment, created_at)`)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!data) return null;
  return { ...data, images: [...data.images].sort((a, b) => a.position - b.position) };
});
export type Produit = NonNullable<Awaited<ReturnType<typeof getProduit>>>;

export async function getSimilaires(categorieSlug: string | undefined, sauf: string) {
  if (!categorieSlug) return [];
  const { produits } = await rechercherProduits({ categorie: categorieSlug, tri: "populaires" });
  return produits.filter((p) => p.id !== sauf).slice(0, 4);
}

// ---------- CMS ----------
export async function getAccueil() {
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

export const getCategories = cache(async () => (await supabase.from("categories").select("*").order("position")).data ?? []);
export const getPage = cache(async (slug: string) => (await supabase.from("pages").select("*").eq("slug", slug).maybeSingle()).data);

/** Illustration de secours tant qu'il n'y a pas de vraie photo. */
export const IMAGE_CATEGORIE: Record<string, string> = {
  homme: "/produits/hoodie-noir.svg",
  femme: "/produits/tshirt-beige.svg",
  accessoires: "/produits/cap-noir.svg",
  chaussures: "/produits/sneaker-blanc.svg",
  vestes: "/produits/jacket-noir.svg",
  pantalons: "/produits/pants-noir.svg",
};
