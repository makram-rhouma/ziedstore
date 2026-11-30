# Zied Store — Logo et maquettes

## Contenu du dossier

- `logo/` : le logo en SVG (vectoriel) et en PNG
  - `zied-store-logo-fond-noir` : version principale sur fond noir
  - `zied-store-logo-transparent` : sans fond, pour les fonds sombres
  - `zied-store-logo-fond-blanc` : pour les fonds clairs
  - `zied-store-logo-compact-clair` / `compact-noir` : version pour le header (sans slogan)
  - `zied-store-icone` : icône de l'app et favicon
- `maquettes/` : captures PNG de chaque écran (web, mobile, admin) et `presentation-zied-store.png`
- `site/` : maquettes HTML/CSS responsive, prêtes à servir de base au code
  - `index.html` (accueil), `produit.html`, `panier.html`, `admin.html`
  - `style.css` : le design system (couleurs, polices, composants, breakpoints)
  - `assets/` : logos, polices (Great Vibes, Cinzel, Montserrat — licence OFL) et illustrations produits

Ouvre `site/index.html` dans le navigateur. Réduis la fenêtre pour voir la version mobile (breakpoint à 860 px).

## Charte

| Rôle | Valeur |
|---|---|
| Noir (fond) | `#0B0B0C` · surfaces `#141416` / `#1D1D20` |
| Or | `#D4A853` · clair `#F2D98F` · foncé `#A97C2F` · dégradé `--or-grad` |
| Crème (sections claires) | `#F4F2EE` · cartes `#E8E5DF` |
| Promo | `#E0533A` |
| Polices | Great Vibes (script du logo), Cinzel (sur-titres), Montserrat (texte, titres) |
| Rayons | 10 / 16 / 24 px · boutons de 52 px de haut |

## Notes pour l'agent qui code

- Les produits, commandes et chiffres de l'admin sont des **données de démonstration**. Il faut les brancher sur la vraie base de données ou l'API.
- Les illustrations dans `assets/produits/` remplacent temporairement les **vraies photos produits**.
- Les variables CSS de `style.css` (`:root`) sont à reprendre telles quelles, par exemple dans la config Tailwind ou des tokens.
- Écrans prévus : accueil, liste et filtres, fiche produit (couleur, taille, quantité), panier et checkout (paiement à la livraison ou carte), admin (tableau de bord, produits, commandes, clients, promotions, catégories, avis, rapports, paramètres).
