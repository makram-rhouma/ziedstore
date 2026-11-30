"use server";
import { supabasePublic } from "@/lib/supabase/public";

const UUID = /^[0-9a-f-]{36}$/i;

/** Prix et stock actuels des variantes du panier (le prix affiché doit suivre la base). */
export async function rafraichirPanier(variantIds: string[]) {
  const ids = variantIds.filter((id) => UUID.test(id)).slice(0, 50);
  if (!ids.length) return {};
  const { data } = await supabasePublic
    .from("product_variants")
    .select("id, stock, product:products(price, is_published)")
    .in("id", ids);
  return Object.fromEntries(
    (data ?? []).map((v) => [v.id, { stock: v.stock, prix: Number(v.product?.price ?? 0), dispo: !!v.product?.is_published }]),
  ) as Record<string, { stock: number; prix: number; dispo: boolean }>;
}

/** Remise qu'appliquera la commande pour ce code (calcul fait en base, table promo non exposée). */
export async function verifierPromo(code: string, sousTotal: number) {
  const c = code.trim().slice(0, 40);
  if (!c) return { ok: false as const, message: "Saisissez un code." };
  const { data, error } = await supabasePublic.rpc("apercu_promo", { p_code: c, p_subtotal: sousTotal });
  if (error) return { ok: false as const, message: "Vérification impossible pour le moment." };
  const r = data?.[0];
  if (!r) return { ok: false as const, message: "Code invalide ou expiré." };
  if (Number(r.discount) <= 0) return { ok: false as const, message: `Ce code s'applique dès ${Number(r.min_order)} TND d'achat.` };
  return { ok: true as const, code: r.code, remise: Number(r.discount) };
}

/** Quelques produits à proposer dans le panier (les plus récents, hors panier). */
export async function recommandations(exclure: string[]) {
  const { data } = await supabasePublic
    .from("products")
    .select("id, name, slug, price, images:product_images(url, position)")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(8);
  return (data ?? [])
    .filter((p) => !exclure.includes(p.id))
    .slice(0, 3)
    .map((p) => ({ id: p.id, name: p.name, slug: p.slug, price: Number(p.price), image: [...p.images].sort((a, b) => a.position - b.position)[0]?.url ?? "/produits/hoodie-noir.svg" }));
}
