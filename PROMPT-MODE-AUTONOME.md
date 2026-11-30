# Prompt « mode autonome » — finir Zied Store d'une traite

> Dans le terminal Claude Code : tape d'abord `/login`, puis vérifie que « auto mode on » s'affiche en bas.
> Ensuite, colle le texte qui suit la ligne ci-dessous.

---

**Nouvelle consigne qui remplace la section 11.7 du prompt maître : à partir de maintenant, tu travailles en autonomie complète jusqu'au site déployé et testé.** Je ne suis pas devant l'écran.

## Ce que je t'autorise dès maintenant (ne me redemande pas)
- Créer, modifier, renommer et supprimer des fichiers **du projet**, sauf `site/`, `logo/`, `maquettes/` et les migrations déjà appliquées.
- `npm install`, `npm run …`, `npx supabase …` (y compris **`db push`** de nouvelles migrations et `gen types`).
- `git add`, `git commit`, `git push origin main` après chaque étape. **Jamais** de `--force` ni de `reset --hard`.
- **Netlify :** créer ou relier le site **`zied-store`** (équipe `makram-benrhouma`), configurer les variables d'environnement, lancer le build et le **déploiement en production**.
- Choisir toi-même les options par défaut les plus raisonnables quand une décision est mineure. Note ces choix dans `DECISIONS.md` au lieu de me poser la question.

## Règles pour ne jamais bloquer
1. **Ne t'arrête pas pour me demander quoi que ce soit.** Si une étape dépend de moi (mot de passe, clé, connexion à un compte), ajoute-la à `A-FAIRE-PAR-MOI.md`, contourne-la si possible et **passe à la suite**.
2. Si une commande échoue, essaie au plus 3 corrections. Ensuite, note le problème dans `A-FAIRE-PAR-MOI.md` et continue avec le reste.
3. **Les tâches longues tournent en arrière-plan, sans les attendre.**
   - La génération d'images (41 visuels, lente sur une RTX 2050 4 Go) : lance-la avec `npm run images -- --upload` et **continue le reste pendant ce temps**.
   - Si ComfyUI ne répond pas, le site utilise les illustrations SVG en attendant. Les images seront remplacées plus tard par le seed (`manifest.json`).
4. **Les clés sont déjà prêtes dans `.env.local`** : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SECRET_KEY`. Utilise-les via les scripts et `process.env`.
   - Tu ne copies jamais une clé dans le code, un commit, un log ou la conversation.
   - Sur Netlify, ne configure que les deux variables `NEXT_PUBLIC_*`. La clé secrète reste en local (seed, upload, création du compte admin de test).
5. Moins de blabla : un message d'une ligne à la fin de chaque étape suffit.

## Ordre de travail jusqu'à la fin
1. **Images :** lance la génération en arrière-plan (voir la règle 3).
2. **Seed** des données de démo (la clé secrète est dans `.env.local`).
3. **Modèles 3D :** TripoSR est trop lourd pour 4 Go. Garde le script `generate-3d.ts` en mode « détecte l'outil, sinon quitte proprement ». La vue 360° suffit en attendant.
4. **Relecture complète de la boutique et de l'admin** par rapport aux maquettes et au prompt maître. Corrige tout ce qui manque ou est cassé, y compris les animations, le responsive à 360, 390, 768, 1024, 1440 et 1920 px, et la page `/suivi`.
5. **Test de bout en bout en local** (`npm run build` puis `npm start`) : commande → appel → confirmation → bordereau et facture PDF → expédiée → livrée ou retournée. Pour tester l'admin, crée un **compte admin de test** avec la clé secrète, et note son e-mail et son mot de passe dans `A-FAIRE-PAR-MOI.md`.
6. **Qualité :** `npm run lint`, `npm test`, `npm run build` sans erreur. Lighthouse ≥ 90 sur l'accueil et une fiche produit.
7. **Déploiement Netlify en production** (`zied-store.netlify.app`) : site relié au repo GitHub pour un déploiement automatique, variables `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` configurées.
   - Si `netlify` n'est pas connecté, lance `netlify login`. C'est la **seule** fois où tu peux attendre que je clique dans le navigateur ; tout le reste continue.
8. **Vérifie le site en ligne :** l'accueil, une fiche produit, une commande test (ensuite annulée) et l'accès à `/admin`. Corrige et redéploie si besoin.
9. Mets à jour l'URL du site dans Supabase (Authentication > URL Configuration), si c'est possible via la CLI. Sinon, note-le.

## Rapport final (un seul message, à la toute fin)
- L'URL en ligne et le dernier commit.
- Ce qui marche, testé.
- Le contenu de `A-FAIRE-PAR-MOI.md`, c'est-à-dire seulement ce qui demande vraiment mon intervention, avec la marche à suivre exacte pour chaque point.

**Commence maintenant, sans me demander de confirmation.**
