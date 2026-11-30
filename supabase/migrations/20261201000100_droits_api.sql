-- =====================================================================
-- Zied Store — migration 4 : droits de l'API (GRANT)
-- Ce projet ne donne pas SELECT/INSERT/UPDATE/DELETE par défaut aux rôles
-- anon et authenticated sur les tables créées par postgres.
-- Les GRANT ouvrent l'accès aux tables ; les règles RLS existantes
-- décident ensuite ligne par ligne.
-- =====================================================================

-- Visiteurs : lecture du catalogue et du contenu, inscription newsletter
grant select on
  public.store_settings, public.categories, public.products, public.product_images,
  public.product_variants, public.reviews, public.hero_slides, public.banners,
  public.pages, public.features
to anon;
grant insert on public.newsletter_subscribers to anon;

-- Connectés (clients et admins) : RLS filtre selon le rôle
grant select, insert, update, delete on
  public.profiles, public.store_settings, public.categories, public.products,
  public.product_images, public.product_variants, public.promo_codes,
  public.orders, public.order_items, public.reviews, public.newsletter_subscribers,
  public.order_calls, public.order_status_history, public.hero_slides,
  public.banners, public.pages, public.features, public.addresses, public.wishlists
to authenticated;
