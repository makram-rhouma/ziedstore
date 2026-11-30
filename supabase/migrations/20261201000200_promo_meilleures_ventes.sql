-- =====================================================================
-- Zied Store — migration 5
-- Aperçu d'un code promo dans le panier (sans exposer la table promo_codes)
-- et meilleures ventes réelles pour l'accueil.
-- =====================================================================

-- Calcule la remise qu'appliquera create_order (même règle), pour l'afficher au panier.
create or replace function public.apercu_promo(p_code text, p_subtotal numeric)
returns table (code text, discount numeric, min_order numeric)
language plpgsql stable security definer set search_path = public as $$
declare v public.promo_codes;
begin
  select * into v from public.promo_codes
   where upper(promo_codes.code) = upper(trim(p_code)) and is_active and (expires_at is null or expires_at > now());
  if not found then return; end if;
  return query select v.code,
    case when p_subtotal < v.min_order then 0::numeric
         when v.kind = 'percent' then round(p_subtotal * v.value / 100, 3)
         else least(v.value, p_subtotal) end,
    v.min_order;
end $$;
grant execute on function public.apercu_promo(text, numeric) to anon, authenticated;

-- Produits les plus vendus (commandes non annulées ni retournées), publiés uniquement.
create or replace function public.meilleures_ventes(p_limit int default 4)
returns table (product_id uuid, quantite bigint)
language sql stable security definer set search_path = public as $$
  select oi.product_id, sum(oi.quantity) as quantite
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    join public.products p on p.id = oi.product_id
   where o.status not in ('annulee','retournee') and p.is_published
   group by oi.product_id
   order by quantite desc
   limit least(greatest(p_limit, 1), 24);
$$;
grant execute on function public.meilleures_ventes(int) to anon, authenticated;
