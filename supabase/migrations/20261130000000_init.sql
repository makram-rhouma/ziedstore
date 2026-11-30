-- =====================================================================
-- Zied Store — schéma initial Supabase (Postgres)
-- À exécuter avec `supabase db push` ou dans Supabase > SQL Editor
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Profils & rôles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Crée un profil à chaque inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Paramètres boutique ----------
create table public.store_settings (
  id int primary key default 1 check (id = 1),
  free_shipping_threshold numeric(10,3) not null default 99,
  shipping_fee numeric(10,3) not null default 7,      -- À CONFIRMER avec Zied
  return_days int not null default 14,
  updated_at timestamptz not null default now()
);
insert into public.store_settings default values;

-- ---------- Catalogue ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  details text,                      -- composition, entretien…
  category_id uuid references public.categories(id) on delete set null,
  gender text check (gender in ('homme','femme','unisexe')),
  price numeric(10,3) not null check (price >= 0),
  compare_at_price numeric(10,3) check (compare_at_price is null or compare_at_price > price),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.products (category_id);
create index on public.products (is_published, created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  color_name text,
  position int not null default 0
);
create index on public.product_images (product_id, position);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text not null default '#000000',
  size text not null,
  sku text unique,
  stock int not null default 0 check (stock >= 0),
  unique (product_id, color_name, size)
);
create index on public.product_variants (product_id);

-- ---------- Promotions ----------
create table public.promo_codes (
  code text primary key,
  kind text not null check (kind in ('percent','fixed')),
  value numeric(10,3) not null check (value > 0),
  min_order numeric(10,3) not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- Commandes ----------
create sequence public.order_number_seq start 1000;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('ZS-' || nextval('public.order_number_seq')),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  governorate text not null,
  note text,
  payment_method text not null check (payment_method in ('cod','card')),
  status text not null default 'pending'
    check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  promo_code text references public.promo_codes(code),
  subtotal numeric(10,3) not null,
  discount numeric(10,3) not null default 0,
  shipping_fee numeric(10,3) not null default 0,
  total numeric(10,3) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (status, created_at desc);
create index on public.orders (user_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  color_name text,
  size text,
  unit_price numeric(10,3) not null,
  quantity int not null check (quantity > 0)
);
create index on public.order_items (order_id);

-- ---------- Avis & newsletter ----------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- ---------- updated_at automatique ----------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger t_products_upd before update on public.products for each row execute function public.touch_updated_at();
create trigger t_orders_upd before update on public.orders for each row execute function public.touch_updated_at();

-- =====================================================================
-- Création de commande côté serveur (prix et stock vérifiés en base)
-- items = [{"variant_id": "...", "quantity": 2}, ...]
-- =====================================================================
create or replace function public.create_order(
  p_items jsonb,
  p_customer_name text, p_phone text, p_email text,
  p_address text, p_city text, p_governorate text,
  p_payment_method text, p_promo_code text default null, p_note text default null
) returns table (out_order_id uuid, out_order_number text, out_total numeric)
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10,3) := 0;
  v_discount numeric(10,3) := 0;
  v_shipping numeric(10,3);
  v_total numeric(10,3);
  v_settings public.store_settings;
  v_promo public.promo_codes;
  it jsonb;
  v record;
  q int;
begin
  if jsonb_array_length(coalesce(p_items,'[]'::jsonb)) = 0 then raise exception 'Panier vide'; end if;
  if p_payment_method not in ('cod','card') then raise exception 'Mode de paiement invalide'; end if;
  select * into v_settings from public.store_settings where id = 1;

  insert into public.orders (user_id, customer_name, phone, email, address, city, governorate, note,
                             payment_method, subtotal, total)
  values (auth.uid(), p_customer_name, p_phone, p_email, p_address, p_city, p_governorate, p_note,
          p_payment_method, 0, 0)
  returning orders.id, orders.order_number into v_order_id, v_order_number;

  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'quantity')::int;
    if q is null or q < 1 then raise exception 'Quantité invalide'; end if;
    select pv.id, pv.stock, pv.color_name, pv.size, p.id as product_id, p.name, p.price
      into v
      from public.product_variants pv join public.products p on p.id = pv.product_id
     where pv.id = (it->>'variant_id')::uuid and p.is_published
     for update of pv;
    if not found then raise exception 'Article introuvable'; end if;
    if v.stock < q then raise exception 'Stock insuffisant pour % (%/%)', v.name, v.color_name, v.size; end if;
    update public.product_variants set stock = stock - q where id = v.id;
    insert into public.order_items (order_id, product_id, variant_id, product_name, color_name, size, unit_price, quantity)
    values (v_order_id, v.product_id, v.id, v.name, v.color_name, v.size, v.price, q);
    v_subtotal := v_subtotal + v.price * q;
  end loop;

  if p_promo_code is not null and length(trim(p_promo_code)) > 0 then
    select * into v_promo from public.promo_codes
     where upper(code) = upper(trim(p_promo_code)) and is_active
       and (expires_at is null or expires_at > now());
    if found and v_subtotal >= v_promo.min_order then
      v_discount := case when v_promo.kind = 'percent'
                         then round(v_subtotal * v_promo.value / 100, 3)
                         else least(v_promo.value, v_subtotal) end;
    end if;
  end if;

  v_shipping := case when v_subtotal - v_discount >= v_settings.free_shipping_threshold then 0 else v_settings.shipping_fee end;
  v_total := v_subtotal - v_discount + v_shipping;

  update public.orders
     set subtotal = v_subtotal, discount = v_discount, shipping_fee = v_shipping, total = v_total,
         promo_code = case when v_discount > 0 then v_promo.code else null end
   where id = v_order_id;

  return query select v_order_id, v_order_number, v_total;
end $$;
grant execute on function public.create_order to anon, authenticated;

-- Remet le stock si une commande est annulée
create or replace function public.restock_on_cancel() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.product_variants pv set stock = pv.stock + oi.quantity
      from public.order_items oi where oi.order_id = new.id and oi.variant_id = pv.id;
  end if;
  return new;
end $$;
create trigger t_orders_restock after update of status on public.orders
  for each row execute function public.restock_on_cancel();

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.promo_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profils
create policy "profil: lire le sien" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profil: modifier le sien" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profil: admin" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Paramètres : lecture publique, écriture admin
create policy "settings: lecture" on public.store_settings for select using (true);
create policy "settings: admin" on public.store_settings for update using (public.is_admin());

-- Catalogue : lecture publique (publié), tout pour admin
create policy "categories: lecture" on public.categories for select using (true);
create policy "categories: admin" on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy "produits: lecture publiés" on public.products for select using (is_published or public.is_admin());
create policy "produits: admin" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "images: lecture" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_published or public.is_admin())));
create policy "images: admin" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy "variantes: lecture" on public.product_variants for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_published or public.is_admin())));
create policy "variantes: admin" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- Codes promo : admin uniquement (la validation passe par create_order)
create policy "promo: admin" on public.promo_codes for all using (public.is_admin()) with check (public.is_admin());

-- Commandes : création via create_order uniquement ; le client voit les siennes ; admin tout
create policy "commandes: lire les siennes" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "commandes: admin" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "lignes: lire les siennes" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- Avis : lecture des approuvés, dépôt par un utilisateur connecté, modération admin
create policy "avis: lecture" on public.reviews for select using (is_approved or public.is_admin());
create policy "avis: déposer" on public.reviews for insert to authenticated
  with check (user_id = auth.uid() and is_approved = false);
create policy "avis: admin" on public.reviews for all using (public.is_admin()) with check (public.is_admin());

-- Newsletter : inscription publique, lecture admin
create policy "newsletter: inscription" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
create policy "newsletter: admin" on public.newsletter_subscribers for select using (public.is_admin());

-- =====================================================================
-- Stockage des photos produits (bucket public en lecture)
-- =====================================================================
insert into storage.buckets (id, name, public) values ('products', 'products', true)
  on conflict (id) do nothing;
create policy "photos: lecture" on storage.objects for select using (bucket_id = 'products');
create policy "photos: admin insert" on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
create policy "photos: admin update" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
create policy "photos: admin delete" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());

-- =====================================================================
-- Catégories de départ (issues des maquettes)
-- =====================================================================
insert into public.categories (name, slug, position) values
  ('Homme','homme',1), ('Femme','femme',2), ('Accessoires','accessoires',3),
  ('Chaussures','chaussures',4), ('Vestes','vestes',5), ('Pantalons','pantalons',6);

-- Pour donner le rôle admin à un compte (après sa première inscription) :
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'EMAIL_ADMIN');
