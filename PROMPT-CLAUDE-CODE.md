# Prompt pour Claude Code — Zied Store

> Ouvre un terminal dans le dossier `zied store`, lance `claude`, puis colle tout le texte ci-dessous.

---

Tu vas développer **Zied Store**, une boutique de vêtements en ligne (site client responsive + back-office admin), en français, prix en TND, pour la Tunisie.

## Ce qui existe déjà dans ce dossier
- `site/` : maquettes HTML/CSS validées (`index.html`, `produit.html`, `panier.html`, `admin.html`) et `style.css` (design system). **Le rendu final doit être fidèle à ces maquettes** : thème noir & or, mêmes couleurs, polices, rayons, composants et breakpoints. Ouvre-les et lis `style.css` avant de coder.
- `maquettes/` : captures PNG de chaque écran (web, mobile, admin), à utiliser comme référence visuelle.
- `logo/` : le logo (SVG/PNG), dont `zied-store-logo-compact-clair.svg` pour le header et `zied-store-icone.svg` pour le favicon.
- `site/assets/fonts/` : Great Vibes, Cinzel, Montserrat (licence OFL). Utilise `next/font/local`.
- `supabase/migrations/20261130000000_init.sql` : **schéma complet de la base** (tables, RLS, fonction `create_order`, bucket `products`). Ne le réécris pas ; ajoute de nouvelles migrations si tu dois le modifier.
- `README.md` : la charte.

## Stack imposée
- **Next.js (App Router) + TypeScript + Tailwind CSS**. Reprends les variables de `style.css` dans la config Tailwind ou en CSS variables.
- **Supabase** (`@supabase/supabase-js` + `@supabase/ssr`) pour la base de données, l'authentification et le stockage des photos.
- **Netlify** pour l'hébergement (adaptateur Next.js de Netlify, `netlify.toml`).
- **GitHub** : `https://github.com/makram-rhouma/ziedstore.git`.

## Accès (sans aucun secret dans le code)
- Supabase project ref : `nurxmccrllrqmcukgwls`
- `NEXT_PUBLIC_SUPABASE_URL=https://nurxmccrllrqmcukgwls.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_Rj-ZVMTupA9rT9FGGyXzxQ_w1ni6vJl`
- Mets ces deux valeurs dans `.env.local`, qui doit être dans `.gitignore`. Crée aussi un `.env.example` sans valeurs.
- **Le mot de passe de la base n'est jamais écrit dans un fichier ni commité.** Quand `supabase link` le demande, laisse-moi le taper moi-même dans le terminal.
- N'utilise pas de clé secrète ou service_role côté client. Les droits admin passent par Supabase Auth, `profiles.role = 'admin'` et les règles RLS déjà en place.

## Étapes
1. **Initialisation** : `git init`, branche `main`, remote `origin` sur le repo GitHub ci-dessus. Crée le projet Next.js à la racine sans écraser `site/`, `logo/`, `maquettes/`, `supabase/` ni `README.md`. Copie les assets utiles dans `public/`. Ajoute `.gitignore` (node_modules, .next, .env*, sauf .env.example).
2. **Base de données** : `npx supabase link --project-ref nurxmccrllrqmcukgwls` (je saisis le mot de passe), puis `npx supabase db push`. Génère ensuite les types : `npx supabase gen types typescript --linked > src/types/database.ts`. Si la CLI pose problème, dis-moi de coller le fichier SQL dans Supabase > SQL Editor.
3. **Boutique client** (responsive, mobile-first, barre d'onglets en bas sur mobile comme dans la maquette) :
   - Accueil : barre d'annonce, header, hero, avantages, catégories, nouveautés avec filtres, bandeau promo, footer avec newsletter.
   - `/boutique` et `/categorie/[slug]` : grille, filtres (catégorie, taille, couleur, prix), tri, pagination.
   - `/produit/[slug]` : galerie, choix couleur et taille selon `product_variants` (taille épuisée barrée), quantité, ajout au panier, accordéons, produits similaires. Métadonnées SEO et Open Graph.
   - Recherche.
   - Panier (stocké dans `localStorage`, via Zustand ou un context) et checkout : nom, téléphone, adresse, ville, gouvernorat (liste des 24 gouvernorats), paiement à la livraison ou carte. L'appel se fait **uniquement via la RPC `create_order`**, qui recalcule prix, stock, promo et livraison côté serveur. Page de confirmation avec le numéro `ZS-xxxx`.
   - Compte client (Supabase Auth, e-mail + mot de passe) : inscription, connexion, historique des commandes.
   - Pour le paiement par carte, crée l'option dans l'interface et l'interface `PaymentProvider`, mais laisse l'intégration (Konnect, Flouci ou ClicToPay) en TODO : je choisirai le prestataire plus tard.
4. **Back-office `/admin`** (accès réservé à `role = 'admin'`, protégé par middleware et vérification côté serveur) :
   - Tableau de bord : CA, commandes, clients, stock faible, courbe des ventes, top produits, dernières commandes.
   - Produits : CRUD complet, upload de photos vers le bucket `products`, variantes couleur/taille/stock, publication.
   - Commandes : liste filtrable, détail, changement de statut (`pending` → `confirmed` → `shipped` → `delivered` / `cancelled`), bon de commande imprimable.
   - Clients, catégories, codes promo, avis (modération), paramètres (`store_settings` : seuil de livraison gratuite, frais de livraison).
5. **Données de démo** : un script `scripts/seed.ts` qui ajoute environ 12 produits avec variantes, en réutilisant les illustrations de `site/assets/produits/` en attendant les vraies photos.
6. **Déploiement Netlify** : équipe `makram-benrhouma`, **nom du projet `zied-store`** (URL `zied-store.netlify.app`). Utilise `npx netlify-cli login`, puis `sites:create --name zied-store`, ou relie le repo GitHub dans l'interface pour un déploiement automatique à chaque push sur `main`. Configure les deux variables `NEXT_PUBLIC_SUPABASE_*` dans Netlify. Ajoute l'URL Netlify dans Supabase > Authentication > URL Configuration.
7. **Qualité** : `npm run build` et `npm run lint` sans erreur. Contraste suffisant, cibles tactiles d'au moins 44 px, `alt` sur toutes les images. Vérifie sur les largeurs 390, 768 et 1440 px.

## Façon de travailler
- Avance étape par étape et fais un commit clair à chaque étape (`feat: …`, `chore: …`), puis pousse sur `main`.
- Demande-moi avant toute action irréversible ou qui touche à mes comptes : création du site Netlify, `db push`, suppression de fichiers.
- À la fin, donne-moi : l'URL Netlify, comment créer le premier compte admin (inscription puis la requête SQL en bas de la migration), et la liste des TODO restants (photos réelles, paiement par carte, frais de livraison à confirmer).

Commence par lire `README.md`, `site/style.css` et la migration SQL, puis propose-moi l'arborescence du projet avant de coder.
