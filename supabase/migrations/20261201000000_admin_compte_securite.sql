-- =====================================================================
-- Zied Store — migration 3
-- Modification des commandes par l'admin, anti-spam en base,
-- compte client (adresses, favoris), seuil de stock faible
-- =====================================================================

-- ---------- Seuil d'alerte de stock ----------
alter table public.store_settings
  add column low_stock_threshold int not null default 3;

-- ---------- Anti-spam : 3 commandes max par téléphone et par heure ----------
-- La RPC create_order est ouverte à anon : la limite doit vivre dans la base.
create or replace function public.limit_orders_per_phone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.orders
       where phone = new.phone and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Trop de commandes pour ce numéro. Réessayez plus tard ou contactez-nous.';
  end if;
  return new;
end $$;
create trigger t_orders_limit_phone before insert on public.orders
  for each row execute function public.limit_orders_per_phone();

-- ---------- Modifier les articles d'une commande avant préparation (admin) ----------
-- p_items = [{"variant_id": "...", "quantity": 2, "unit_price": 89}]  (unit_price optionnel)
-- Remet l'ancien stock, retire le nouveau, recalcule remise, livraison et total.
create or replace function public.admin_set_order_items(
  p_order_id uuid, p_items jsonb, p_shipping_fee numeric default null
) returns void language plpgsql security definer set search_path = public as $$
declare
  o public.orders; v_settings public.store_settings; v_promo public.promo_codes;
  it jsonb; v record; q int;
  v_sub numeric(10,3) := 0; v_disc numeric(10,3) := 0; v_ship numeric(10,3);
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  if jsonb_array_length(coalesce(p_items,'[]'::jsonb)) = 0 then raise exception 'La commande doit contenir au moins un article'; end if;
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'Commande introuvable'; end if;
  if o.status not in ('nouvelle','injoignable','confirmee') then
    raise exception 'Commande déjà préparée : modification impossible';
  end if;
  select * into v_settings from public.store_settings where id = 1;

  -- 1. Remettre le stock des anciennes lignes (agrégé : une variante peut apparaître deux fois)
  update public.product_variants pv set stock = pv.stock + s.q
    from (select variant_id, sum(quantity) q from public.order_items
           where order_id = p_order_id and variant_id is not null group by variant_id) s
   where pv.id = s.variant_id;
  delete from public.order_items where order_id = p_order_id;

  -- 2. Nouvelles lignes
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'quantity')::int;
    if q is null or q < 1 or q > 50 then raise exception 'Quantité invalide'; end if;
    select pv.id, pv.stock, pv.color_name, pv.size, p.id as product_id, p.name, p.price
      into v
      from public.product_variants pv join public.products p on p.id = pv.product_id
     where pv.id = (it->>'variant_id')::uuid
     for update of pv;
    if not found then raise exception 'Article introuvable'; end if;
    if v.stock < q then raise exception 'Stock insuffisant pour % (% / %)', v.name, v.color_name, v.size; end if;
    update public.product_variants set stock = stock - q where id = v.id;
    insert into public.order_items (order_id, product_id, variant_id, product_name, color_name, size, unit_price, quantity)
    values (p_order_id, v.product_id, v.id, v.name, v.color_name, v.size,
            coalesce((it->>'unit_price')::numeric, v.price), q);
    v_sub := v_sub + coalesce((it->>'unit_price')::numeric, v.price) * q;
  end loop;

  -- 3. Remise : le code accepté à la commande reste valable, même expiré depuis
  if o.promo_code is not null then
    select * into v_promo from public.promo_codes where code = o.promo_code;
    if found and v_sub >= v_promo.min_order then
      v_disc := case when v_promo.kind = 'percent' then round(v_sub * v_promo.value / 100, 3)
                     else least(v_promo.value, v_sub) end;
    end if;
  end if;

  v_ship := coalesce(p_shipping_fee,
    case when v_sub - v_disc >= v_settings.free_shipping_threshold then 0 else v_settings.shipping_fee end);
  if v_ship < 0 then raise exception 'Frais de livraison invalides'; end if;

  update public.orders set subtotal = v_sub, discount = v_disc, shipping_fee = v_ship,
         total = v_sub - v_disc + v_ship
   where id = p_order_id;
end $$;
grant execute on function public.admin_set_order_items(uuid, jsonb, numeric) to authenticated;

-- ---------- Compte client : adresses enregistrées ----------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,
  first_name text not null,
  last_name text not null,
  phone text not null check (phone ~ '^[2-9][0-9]{7}$'),
  phone2 text,
  address text not null,
  city text,
  governorate text not null,
  delegation text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.addresses (user_id);

-- ---------- Compte client : favoris ----------
create table public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table public.addresses enable row level security;
alter table public.wishlists enable row level security;

create policy "adresses: les siennes" on public.addresses for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "adresses: admin" on public.addresses for select using (public.is_admin());
create policy "favoris: les siens" on public.wishlists for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
