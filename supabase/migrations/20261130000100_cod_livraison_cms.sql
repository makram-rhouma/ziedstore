-- =====================================================================
-- Zied Store — migration 2
-- Paiement à la livraison uniquement, confirmation par appel,
-- livraison First Delivery (bordereau + facture), contenu éditable (CMS), 3D
-- =====================================================================

-- ---------- Paramètres boutique (tout éditable dans l'admin) ----------
alter table public.store_settings
  add column store_name text not null default 'Zied Store',
  add column slogan text default 'Wear the best',
  add column phone text,
  add column whatsapp text,
  add column email text,
  add column address text,
  add column matricule_fiscal text,         -- affiché sur la facture
  add column rne text,
  add column instagram_url text,
  add column facebook_url text,
  add column tiktok_url text,
  add column announcement text default 'Livraison gratuite à partir de 99 TND',
  add column carrier_name text not null default 'First Delivery',
  add column carrier_phone text,
  add column theme_event text not null default 'aucun' check (theme_event in ('aucun','ramadan','aid','soldes','rentree')),
  add column logo_url text,
  add column favicon_url text;

-- ---------- Produits : 3D et 360° ----------
alter table public.products
  add column model_3d_url text,             -- fichier .glb dans le bucket media
  add column spin_images text[] not null default '{}',  -- photos 360° dans l'ordre
  add column weight_grams int;

-- ---------- Commandes : paiement à la livraison uniquement ----------
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders alter column payment_method set default 'cod';
alter table public.orders add constraint orders_payment_method_check check (payment_method = 'cod');

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders alter column status set default 'nouvelle';
alter table public.orders add constraint orders_status_check check (status in (
  'nouvelle',      -- passée sur le site, à appeler
  'injoignable',   -- client pas répondu (on rappelle)
  'confirmee',     -- confirmée par téléphone
  'annulee',       -- annulée (client ou boutique)
  'prete',         -- colis emballé, bordereau imprimé
  'expediee',      -- remise à First Delivery
  'livree',        -- livrée et encaissée
  'retournee'      -- refusée / retour
));

alter table public.orders
  add column first_name text,
  add column last_name text,
  add column phone2 text,
  add column delegation text,
  add column postal_code text,
  add column call_attempts int not null default 0,
  add column confirmed_at timestamptz,
  add column confirmed_by uuid references auth.users(id),
  add column carrier text not null default 'first_delivery',
  add column tracking_number text,
  add column invoice_number text unique,
  add column package_count int not null default 1,
  add column shipped_at timestamptz,
  add column delivered_at timestamptz,
  add column internal_note text;

-- Numéro de téléphone tunisien : 8 chiffres
alter table public.orders add constraint orders_phone_tn check (phone ~ '^[2-9][0-9]{7}$');

-- Historique des appels de confirmation
create table public.order_calls (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  admin_id uuid references auth.users(id),
  outcome text not null check (outcome in ('confirmee','injoignable','rappeler','annulee','faux_numero')),
  note text,
  created_at timestamptz not null default now()
);
create index on public.order_calls (order_id, created_at desc);

-- Historique des statuts
create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid,
  created_at timestamptz not null default now()
);

-- ---------- Restock : annulée ou retournée ----------
create or replace function public.restock_on_cancel() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('annulee','retournee') and old.status not in ('annulee','retournee') then
    update public.product_variants pv set stock = pv.stock + oi.quantity
      from public.order_items oi where oi.order_id = new.id and oi.variant_id = pv.id;
  end if;
  return new;
end $$;

create or replace function public.log_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status, changed_by) values (new.id, new.status, auth.uid());
    if new.status = 'confirmee' and new.confirmed_at is null then new.confirmed_at := now(); new.confirmed_by := auth.uid(); end if;
    if new.status = 'expediee' and new.shipped_at is null then new.shipped_at := now(); end if;
    if new.status = 'livree' and new.delivered_at is null then new.delivered_at := now(); end if;
  end if;
  return new;
end $$;
create trigger t_orders_status_log before update of status on public.orders
  for each row execute function public.log_status();

-- ---------- Enregistrer un appel (admin) ----------
create or replace function public.log_call(p_order_id uuid, p_outcome text, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  insert into public.order_calls (order_id, admin_id, outcome, note) values (p_order_id, auth.uid(), p_outcome, p_note);
  update public.orders set call_attempts = call_attempts + 1,
    status = case p_outcome when 'confirmee' then 'confirmee'
                            when 'annulee' then 'annulee'
                            when 'faux_numero' then 'annulee'
                            when 'injoignable' then 'injoignable'
                            else status end
  where id = p_order_id;
end $$;

-- ---------- Numéro de facture (attribué une seule fois) ----------
create sequence public.invoice_seq start 1;
create or replace function public.assign_invoice_number(p_order_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v text;
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  select invoice_number into v from public.orders where id = p_order_id for update;
  if v is null then
    v := 'FZS-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.invoice_seq')::text, 5, '0');
    update public.orders set invoice_number = v where id = p_order_id;
  end if;
  return v;
end $$;

-- ---------- Nouvelle création de commande (nom, prénom, téléphone, adresse) ----------
drop function if exists public.create_order(jsonb, text, text, text, text, text, text, text, text, text);

create or replace function public.create_order(
  p_items jsonb,
  p_first_name text, p_last_name text, p_phone text, p_phone2 text,
  p_address text, p_city text, p_governorate text, p_delegation text default null,
  p_note text default null, p_promo_code text default null, p_email text default null
) returns table (out_order_id uuid, out_order_number text, out_total numeric)
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid; v_order_number text;
  v_subtotal numeric(10,3) := 0; v_discount numeric(10,3) := 0;
  v_shipping numeric(10,3); v_total numeric(10,3);
  v_settings public.store_settings; v_promo public.promo_codes;
  it jsonb; v record; q int; v_phone text;
begin
  if jsonb_array_length(coalesce(p_items,'[]'::jsonb)) = 0 then raise exception 'Panier vide'; end if;
  if coalesce(trim(p_first_name),'') = '' or coalesce(trim(p_last_name),'') = '' then raise exception 'Nom et prénom obligatoires'; end if;
  if coalesce(trim(p_address),'') = '' then raise exception 'Adresse obligatoire'; end if;
  v_phone := regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g');
  if v_phone like '216%' and length(v_phone) = 11 then v_phone := substr(v_phone, 4); end if;
  if v_phone !~ '^[2-9][0-9]{7}$' then raise exception 'Numéro de téléphone invalide'; end if;
  select * into v_settings from public.store_settings where id = 1;

  insert into public.orders (user_id, first_name, last_name, customer_name, phone, phone2, email,
                             address, city, governorate, delegation, note, payment_method, subtotal, total)
  values (auth.uid(), trim(p_first_name), trim(p_last_name), trim(p_first_name) || ' ' || trim(p_last_name),
          v_phone, nullif(regexp_replace(coalesce(p_phone2,''), '[^0-9]', '', 'g'), ''), p_email,
          trim(p_address), p_city, p_governorate, p_delegation, p_note, 'cod', 0, 0)
  returning orders.id, orders.order_number into v_order_id, v_order_number;

  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'quantity')::int;
    if q is null or q < 1 or q > 20 then raise exception 'Quantité invalide'; end if;
    select pv.id, pv.stock, pv.color_name, pv.size, p.id as product_id, p.name, p.price
      into v
      from public.product_variants pv join public.products p on p.id = pv.product_id
     where pv.id = (it->>'variant_id')::uuid and p.is_published
     for update of pv;
    if not found then raise exception 'Article introuvable'; end if;
    if v.stock < q then raise exception 'Stock insuffisant pour % (% / %)', v.name, v.color_name, v.size; end if;
    update public.product_variants set stock = stock - q where id = v.id;
    insert into public.order_items (order_id, product_id, variant_id, product_name, color_name, size, unit_price, quantity)
    values (v_order_id, v.product_id, v.id, v.name, v.color_name, v.size, v.price, q);
    v_subtotal := v_subtotal + v.price * q;
  end loop;

  if p_promo_code is not null and length(trim(p_promo_code)) > 0 then
    select * into v_promo from public.promo_codes
     where upper(code) = upper(trim(p_promo_code)) and is_active and (expires_at is null or expires_at > now());
    if found and v_subtotal >= v_promo.min_order then
      v_discount := case when v_promo.kind = 'percent' then round(v_subtotal * v_promo.value / 100, 3)
                         else least(v_promo.value, v_subtotal) end;
    end if;
  end if;

  v_shipping := case when v_subtotal - v_discount >= v_settings.free_shipping_threshold then 0 else v_settings.shipping_fee end;
  v_total := v_subtotal - v_discount + v_shipping;

  update public.orders set subtotal = v_subtotal, discount = v_discount, shipping_fee = v_shipping, total = v_total,
         promo_code = case when v_discount > 0 then v_promo.code else null end
   where id = v_order_id;
  insert into public.order_status_history (order_id, status) values (v_order_id, 'nouvelle');

  return query select v_order_id, v_order_number, v_total;
end $$;
grant execute on function public.create_order(jsonb, text, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- Suivi public d'une commande (numéro + téléphone), sans compte
create or replace function public.track_order(p_order_number text, p_phone text)
returns table (order_number text, status text, total numeric, created_at timestamptz, tracking_number text)
language sql stable security definer set search_path = public as $$
  select o.order_number, o.status, o.total, o.created_at, o.tracking_number from public.orders o
   where o.order_number = upper(trim(p_order_number))
     and o.phone = right(regexp_replace(p_phone, '[^0-9]', '', 'g'), 8);
$$;
grant execute on function public.track_order(text, text) to anon, authenticated;

-- ---------- CMS : contenu du site modifiable par l'admin ----------
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  eyebrow text default 'Zied Store',
  title text not null,
  highlight text,                    -- partie du titre en or
  subtitle text,
  cta_label text default 'Découvrir la collection',
  cta_href text default '/boutique',
  image_url text,
  image_mobile_url text,
  position int not null default 0,
  is_active boolean not null default true
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('promo_accueil','haut_boutique','popup','annonce')),
  title text, subtitle text, badge text,
  cta_label text, cta_href text,
  image_url text,
  starts_at timestamptz, ends_at timestamptz,
  is_active boolean not null default true,
  position int not null default 0
);

create table public.pages (
  slug text primary key,             -- a-propos, cgv, livraison-retours, contact, guide-tailles
  title text not null,
  content text not null default '',  -- Markdown
  updated_at timestamptz not null default now()
);

create table public.features (       -- bandeau d'avantages (livraison, paiement…)
  id uuid primary key default gen_random_uuid(),
  icon text not null,                 -- nom d'icône lucide
  title text not null,
  subtitle text,
  position int not null default 0,
  is_active boolean not null default true
);

alter table public.hero_slides enable row level security;
alter table public.banners enable row level security;
alter table public.pages enable row level security;
alter table public.features enable row level security;
alter table public.order_calls enable row level security;
alter table public.order_status_history enable row level security;

create policy "hero: lecture" on public.hero_slides for select using (is_active or public.is_admin());
create policy "hero: admin" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());
create policy "bannieres: lecture" on public.banners for select using (
  (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_admin());
create policy "bannieres: admin" on public.banners for all using (public.is_admin()) with check (public.is_admin());
create policy "pages: lecture" on public.pages for select using (true);
create policy "pages: admin" on public.pages for all using (public.is_admin()) with check (public.is_admin());
create policy "features: lecture" on public.features for select using (is_active or public.is_admin());
create policy "features: admin" on public.features for all using (public.is_admin()) with check (public.is_admin());
create policy "appels: admin" on public.order_calls for all using (public.is_admin()) with check (public.is_admin());
create policy "historique: admin" on public.order_status_history for select using (public.is_admin());

-- Bucket "media" pour images du site (hero, bannières), modèles 3D (.glb), logo
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
create policy "media: lecture" on storage.objects for select using (bucket_id = 'media');
create policy "media: admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media: admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media: admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------- Contenu de départ ----------
insert into public.hero_slides (eyebrow, title, highlight, subtitle, position) values
  ('Zied Store', 'Style moderne', 'à prix incroyables', 'Découvrez notre nouvelle collection et affirmez votre style.', 1);
insert into public.features (icon, title, subtitle, position) values
  ('truck', 'Livraison rapide', 'Partout en Tunisie', 1),
  ('hand-coins', 'Paiement à la livraison', 'Vous payez à la réception', 2),
  ('headphones', 'Support 7j/7', 'Toujours à votre écoute', 3),
  ('package-check', 'Échange facile', 'Sous 14 jours', 4);
insert into public.banners (placement, title, subtitle, badge, cta_label, cta_href) values
  ('promo_accueil', '−50%', 'Sur une sélection d''articles', 'Offre limitée', 'J''en profite', '/boutique?promo=1');
insert into public.pages (slug, title) values
  ('a-propos','À propos'), ('livraison-retours','Livraison & retours'), ('cgv','Conditions générales de vente'),
  ('guide-tailles','Guide des tailles'), ('contact','Contact');
