# Décisions prises en autonomie

Choix mineurs faits sans te demander, pour ne pas bloquer. Chacun se change facilement.

| Sujet | Décision | Pourquoi / comment revenir dessus |
|---|---|---|
| Format des prix | `89 TND`, `89,500 TND` quand il y a des millimes, partout (site, admin, PDF) | `src/lib/format.ts` |
| Seed sans clé secrète | Le seed passe par la CLI Supabase liée (`npx supabase db query --remote`) | `SUPABASE_SECRET_KEY` absente de `.env.local` ; aucune clé dans le code |
| Admin de test | Créé directement en base (`npm run admin:test`), e-mail `admin.test@zied-store.test` | Mot de passe aléatoire dans `.admin-test.local` (ignoré par git). À supprimer avant l'ouverture |
| Upload des images IA | Avec la clé secrète si présente, sinon avec la session de l'admin de test | `scripts/images/generate.ts` |
| Données de démo | 12 produits, 11 commandes « Client Démo » marquées `[démo]`, numéros fictifs `29000101`…`29000111` | `npm run seed` les remplace ; ne pas appeler ces numéros |
| Photos en attendant l'IA | Illustrations SVG de `public/produits/` | Remplacées par `npm run seed -- --images` dès que `generated/manifest.json` existe |
| 3D | `generate-3d.ts` ne tourne que si TripoSR / Stable Fast 3D est installé et qu'il y a ≥ 6 Go de VRAM | RTX 2050 4 Go : la vue 360° et les photos suffisent |
| Fichiers de notes | `A-FAIRE-PAR-MOI.md` n'est pas commité (contient l'identifiant de test) | Voir `.gitignore` |
| Délégation au checkout | Le champ « Délégation / ville » est enregistré dans `city` et `delegation` | Pas de liste officielle des délégations par gouvernorat intégrée |
| Limite anti-spam | 3 commandes/heure/téléphone (SQL) + 5 tentatives/10 min/IP (mémoire du serveur) | Migration 3 et `src/actions/commande.ts` |
| Tableau de bord, clients | Calculs en JS sur ≤ 5 000 commandes | Passer à une vue SQL si le volume augmente |
| Scroll horizontal des catégories | `motion` au lieu de GSAP | Une dépendance de moins, même effet |
| Netlify | Site `zied-store`, équipe `makram-benrhouma`, seules les 2 variables `NEXT_PUBLIC_*` configurées | La clé secrète reste en local |
