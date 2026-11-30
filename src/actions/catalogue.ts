"use server";
import { getProduitsParIds, lireFiltres, rechercherProduits } from "@/lib/catalogue";
import { supabasePublic } from "@/lib/supabase/public";

/** Page suivante du catalogue (chargement infini). Les filtres sont relus et bornés côté serveur. */
export async function chargerPage(params: Record<string, string>, categorie: string | undefined, page: number) {
  return rechercherProduits(lireFiltres(params, categorie), Math.max(0, Math.min(page, 100)));
}

/** Recherche instantanée (palette ⌘K) : 6 résultats max. */
export async function rechercheRapide(q: string) {
  const terme = q.trim().slice(0, 60).replace(/[%_,()]/g, " ");
  if (terme.length < 2) return [];
  const { data } = await supabasePublic
    .from("products")
    .select("id, name, slug, price, images:product_images(url, position)")
    .eq("is_published", true)
    .ilike("name", `%${terme}%`)
    .limit(6);
  return (data ?? []).map((p) => ({
    id: p.id, name: p.name, slug: p.slug, price: p.price,
    image: [...p.images].sort((a, b) => a.position - b.position)[0]?.url ?? "/produits/hoodie-noir.svg",
  }));
}

/** Cartes produit pour une liste d'ids (favoris). */
export async function produitsParIds(ids: string[]) {
  const sures = ids.filter((i) => /^[0-9a-f-]{36}$/i.test(i)).slice(0, 60);
  return sures.length ? getProduitsParIds(sures) : [];
}
