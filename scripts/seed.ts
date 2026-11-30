/**
 * Données de démo : produits + variantes + photos, contenu CMS, codes promo, avis, ~11 commandes.
 *   npm run seed            (rejouable : remplace les produits et commandes de démo)
 *
 * Passe par la CLI Supabase déjà liée (`npx supabase db query --remote`), donc aucune clé dans le code.
 * Photos : URLs de generated/manifest.json si les images IA ont été envoyées, sinon illustrations public/produits/*.svg.
 * Les commandes de démo sont marquées « [démo] » et leurs clients « Client Démo » : ne pas les appeler.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PRODUITS_DEMO, nomImage } from "./donnees-demo";

const manifeste: Record<string, string> = existsSync("generated/manifest.json") ? JSON.parse(readFileSync("generated/manifest.json", "utf8")) : {};
const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
const image = (nom: string, secours: string) => manifeste[nom] ?? secours;

// --images : ne remplace que les visuels (photos produit, catégories, hero, bannière) sans toucher aux commandes
const IMAGES_SEULEMENT = process.argv.includes("--images");
const sql: string[] = ["begin;"];
if (IMAGES_SEULEMENT) {
  for (const p of PRODUITS_DEMO) {
    sql.push(`delete from public.product_images where product_id = (select id from public.products where slug = ${q(p.slug)});`);
    p.couleurs.forEach((c, ci) => sql.push(`insert into public.product_images (product_id, url, color_name, position) select id, ${q(image(nomImage(p, c), `/produits/${p.illustration}-${c.fichier}.svg`))}, ${q(c.nom)}, ${ci} from public.products where slug = ${q(p.slug)};`));
  }
  for (const slug of ["homme", "femme", "accessoires", "chaussures", "vestes", "pantalons"]) if (manifeste[`cat-${slug}`]) sql.push(`update public.categories set image_url = ${q(manifeste[`cat-${slug}`])} where slug = ${q(slug)};`);
  if (manifeste["hero-homme"]) sql.push(`update public.hero_slides set image_url = ${q(manifeste["hero-homme"])}, image_mobile_url = ${q(manifeste["hero-homme-mobile"] ?? null)} where position = 0;`);
  if (manifeste["hero-femme"]) sql.push(`update public.hero_slides set image_url = ${q(manifeste["hero-femme"])}, image_mobile_url = ${q(manifeste["hero-femme-mobile"] ?? null)} where position = 1;`);
  if (manifeste["promo-50"]) sql.push(`update public.banners set image_url = ${q(manifeste["promo-50"])} where placement = 'promo_accueil';`);
  sql.push("commit;");
} else {

// ---------- Produits ----------
sql.push(`delete from public.products where slug in (${PRODUITS_DEMO.map((p) => q(p.slug)).join(",")});`);
PRODUITS_DEMO.forEach((p, k) => {
  sql.push(`insert into public.products (slug, name, description, details, category_id, gender, price, compare_at_price, is_published, is_featured, created_at)
    values (${q(p.slug)}, ${q(p.nom)}, ${q(p.description)}, ${q(p.details)}, (select id from public.categories where slug = ${q(p.categorie)}), ${q(p.genre)},
            ${p.prix}, ${p.prixBarre ?? "null"}, true, ${!!p.vedette}, now() - interval '${k * 2} days');`);
  p.couleurs.forEach((c, ci) => {
    const url = image(nomImage(p, c), `/produits/${p.illustration}-${c.fichier}.svg`);
    sql.push(`insert into public.product_images (product_id, url, color_name, position) values ((select id from public.products where slug = ${q(p.slug)}), ${q(url)}, ${q(c.nom)}, ${ci});`);
    p.tailles.forEach((t, ti) => {
      // Stock varié : quelques tailles épuisées ou presque, pour voir les états sur la fiche
      const stock = (k + ci + ti) % 7 === 0 ? 0 : (k + ti) % 5 === 0 ? 2 : 8 + ((k * 3 + ti) % 15);
      sql.push(`insert into public.product_variants (product_id, color_name, color_hex, size, stock, sku) values ((select id from public.products where slug = ${q(p.slug)}), ${q(c.nom)}, ${q(c.hex)}, ${q(t)}, ${stock}, ${q(`ZS-${k + 1}-${c.fichier.slice(0, 3).toUpperCase()}-${t}`)});`);
    });
  });
});

// ---------- Catégories (images) ----------
for (const [slug, secours] of Object.entries({ homme: "/produits/hoodie-noir.svg", femme: "/produits/tshirt-beige.svg", accessoires: "/produits/cap-noir.svg", chaussures: "/produits/sneaker-blanc.svg", vestes: "/produits/jacket-noir.svg", pantalons: "/produits/pants-noir.svg" }))
  sql.push(`update public.categories set image_url = ${q(image(`cat-${slug}`, secours))} where slug = ${q(slug)};`);

// ---------- Contenu ----------
sql.push(`delete from public.hero_slides;`);
sql.push(`insert into public.hero_slides (eyebrow, title, highlight, subtitle, cta_label, cta_href, image_url, image_mobile_url, position) values
  ('Zied Store', 'Style moderne', 'à prix incroyables', 'Découvrez notre nouvelle collection et affirmez votre style. Des pièces premium pour homme et femme, livrées chez vous.', 'Découvrir la collection', '/boutique', ${q(manifeste["hero-homme"] ?? null)}, ${q(manifeste["hero-homme-mobile"] ?? null)}, 0),
  ('Zied Store', 'Elle ose', 'l''élégance', 'Robes, hoodies et pièces fortes : la collection femme est arrivée.', 'Voir la collection femme', '/categorie/femme', ${q(manifeste["hero-femme"] ?? null)}, ${q(manifeste["hero-femme-mobile"] ?? null)}, 1);`);
sql.push(`update public.banners set image_url = ${q(manifeste["promo-50"] ?? null)}, subtitle = 'Sur une sélection d''articles, dans la limite des stocks disponibles.' where placement = 'promo_accueil';`);
sql.push(`update public.store_settings set announcement = 'Livraison gratuite à partir de 99 TND', slogan = 'Wear the best' where id = 1;`);

const PAGES: Record<string, string> = {
  "a-propos": `## Wear the best\n\nZied Store est né à Tunis d'une idée simple : porter des pièces **premium**, bien coupées et durables, sans payer le prix des grandes maisons.\n\nChaque modèle est choisi pour sa matière, son tombé et ses finitions — couronne brodée fil or, molletons épais, cuirs pleine fleur.\n\n## Notre promesse\n\n- Livraison dans les **24 gouvernorats**\n- **Paiement à la livraison** : vous payez en espèces à la réception\n- Un vrai service client, joignable par téléphone et WhatsApp\n- Échange facile sous 14 jours\n\nMarhba bik chez Zied Store.`,
  "livraison-retours": `## Livraison\n\n- Livraison par **First Delivery** partout en Tunisie, en 24 à 72 h ouvrées après confirmation.\n- **Gratuite dès 99 TND** d'achat ; sinon 7 TND.\n- Après votre commande, notre équipe vous **appelle pour confirmer** l'adresse et les articles.\n\n## Paiement\n\nUniquement **à la livraison**, en espèces, au livreur.\n\n## Échanges et retours\n\n- Échange de taille ou de couleur sous **14 jours** après réception.\n- L'article doit être non porté, non lavé, avec son étiquette.\n- Contactez-nous par téléphone ou WhatsApp avec votre numéro de commande.`,
  cgv: `## Conditions générales de vente\n\n**Article 1 — Objet.** Les présentes conditions régissent les ventes conclues sur le site Zied Store.\n\n**Article 2 — Prix.** Les prix sont indiqués en dinars tunisiens (TND), toutes taxes comprises. Les frais de livraison sont précisés avant la validation.\n\n**Article 3 — Commande.** La commande est confirmée par téléphone par notre équipe. Zied Store peut annuler une commande injoignable ou incomplète.\n\n**Article 4 — Paiement.** Le paiement s'effectue en espèces à la livraison.\n\n**Article 5 — Livraison.** Les délais sont donnés à titre indicatif.\n\n**Article 6 — Échanges.** Voir la page Livraison & retours.\n\n**Article 7 — Données personnelles.** Vos coordonnées servent uniquement au traitement de votre commande.\n\n_À compléter avec les informations légales de la société (matricule fiscal, RNE, adresse)._`,
  "guide-tailles": `## Hauts (hoodies, t-shirts, vestes)\n\n| Taille | Tour de poitrine | Longueur |\n|---|---|---|\n| XS | 84–88 cm | 64 cm |\n| S | 88–94 cm | 67 cm |\n| M | 94–100 cm | 70 cm |\n| L | 100–106 cm | 73 cm |\n| XL | 106–112 cm | 76 cm |\n\n## Bas (pantalons)\n\n| Taille | Tour de taille | Tour de hanches |\n|---|---|---|\n| S | 72–78 cm | 90–96 cm |\n| M | 78–84 cm | 96–102 cm |\n| L | 84–90 cm | 102–108 cm |\n| XL | 90–96 cm | 108–114 cm |\n\n## Chaussures\n\nNos sneakers taillent normalement : prenez votre pointure habituelle.\n\n_Entre deux tailles ? Prenez la plus grande pour un style oversize._`,
  contact: `Une question sur une taille, une commande ou un échange ? Notre équipe répond **7 jours sur 7**.\n\nLe plus rapide : **WhatsApp** (bouton en bas à droite).`,
};
for (const [slug, contenu] of Object.entries(PAGES)) sql.push(`update public.pages set content = ${q(contenu)}, updated_at = now() where slug = ${q(slug)};`);

// ---------- Codes promo ----------
sql.push(`insert into public.promo_codes (code, kind, value, min_order, is_active, expires_at) values
  ('MARHBA10', 'percent', 10, 0, true, null), ('ZIED20', 'fixed', 20, 150, true, now() + interval '90 days'), ('HIVER30', 'percent', 30, 200, false, null)
  on conflict (code) do update set kind = excluded.kind, value = excluded.value, min_order = excluded.min_order, is_active = excluded.is_active;`);

// ---------- Avis ----------
sql.push(`delete from public.reviews where author_name like '% (démo)';`);
const avis: [string, string, number, string, boolean][] = [
  ["hoodie-signature-zied", "Yassine B. (démo)", 5, "Molleton vraiment épais, la broderie or est superbe. Livré en 48 h à Sfax.", true],
  ["robe-midi-elegance", "Amira K. (démo)", 5, "Portée pour un mariage, tout le monde m'a demandé d'où elle venait !", true],
  ["sneakers-urban-white", "Mehdi T. (démo)", 4, "Très confortables, taillent normalement.", true],
  ["t-shirt-essential-crown", "Sarra M. (démo)", 5, "Le coton est épais, ne se déforme pas au lavage.", true],
  ["veste-bomber-premium", "Karim H. (démo)", 4, "Belle coupe, la doublure satinée fait la différence.", false],
];
for (const [slug, nom, note, texte, ok] of avis)
  sql.push(`insert into public.reviews (product_id, author_name, rating, comment, is_approved) values ((select id from public.products where slug = ${q(slug)}), ${q(nom)}, ${note}, ${q(texte)}, ${ok});`);

// ---------- Commandes (flux d'appels) ----------
sql.push(`delete from public.orders where note like '[démo]%';`);
type Cmd = { var: [string, string, string][]; tel: string; gouv: string; ville: string; statut: string; jours: number; appels?: string[]; suivi?: string; promo?: string };
const commandes: Cmd[] = [
  { var: [["hoodie-signature-zied", "Noir", "L"]], tel: "29000101", gouv: "Tunis", ville: "La Marsa", statut: "nouvelle", jours: 0 },
  { var: [["robe-midi-elegance", "Bordeaux", "M"], ["casquette-brodee-gold", "Noir", "Unique"]], tel: "29000102", gouv: "Sousse", ville: "Hammam Sousse", statut: "nouvelle", jours: 1, promo: "MARHBA10" },
  { var: [["sneakers-urban-white", "Blanc", "42"]], tel: "29000103", gouv: "Sfax", ville: "Sfax Ville", statut: "nouvelle", jours: 2 },
  { var: [["pantalon-jogger-luxe", "Gris", "M"]], tel: "29000104", gouv: "Nabeul", ville: "Hammamet", statut: "injoignable", jours: 3, appels: ["injoignable", "injoignable"] },
  { var: [["t-shirt-essential-crown", "Beige", "M"], ["t-shirt-essential-crown", "Noir", "M"]], tel: "29000105", gouv: "Ariana", ville: "Ennasr", statut: "confirmee", jours: 4, appels: ["confirmee"] },
  { var: [["veste-bomber-premium", "Noir", "L"]], tel: "29000106", gouv: "Monastir", ville: "Monastir", statut: "confirmee", jours: 5, appels: ["injoignable", "confirmee"] },
  { var: [["hoodie-zip-femme", "Gris", "S"]], tel: "29000107", gouv: "Bizerte", ville: "Bizerte Nord", statut: "prete", jours: 6, appels: ["confirmee"] },
  { var: [["robe-satin-nuit", "Noir", "S"]], tel: "29000108", gouv: "Ben Arous", ville: "Ezzahra", statut: "expediee", jours: 8, appels: ["confirmee"], suivi: "FD-DEMO-000108" },
  { var: [["hoodie-signature-zied", "Gris", "M"], ["pantalon-jogger-luxe", "Noir", "L"]], tel: "29000109", gouv: "Tunis", ville: "El Menzah", statut: "livree", jours: 12, appels: ["confirmee"], suivi: "FD-DEMO-000109" },
  { var: [["pantalon-large-femme", "Beige", "M"]], tel: "29000110", gouv: "Kairouan", ville: "Kairouan", statut: "retournee", jours: 15, appels: ["confirmee"], suivi: "FD-DEMO-000110" },
  { var: [["veste-teddy-femme", "Beige", "S"]], tel: "29000111", gouv: "Gabès", ville: "Gabès", statut: "annulee", jours: 9, appels: ["annulee"] },
];
const prenoms = ["Client", "Cliente"];
const chaine = ["nouvelle", "confirmee", "prete", "expediee"];
sql.push("do $$ declare v_id uuid; begin");
commandes.forEach((c, i) => {
  const items = c.var.map(([slug, coul, t]) => `jsonb_build_object('variant_id', (select pv.id from public.product_variants pv join public.products p on p.id = pv.product_id where p.slug = ${q(slug)} and pv.color_name = ${q(coul)} and pv.size = ${q(t)}), 'quantity', 1)`).join(", ");
  sql.push(`  update public.product_variants pv set stock = greatest(pv.stock, 5) from public.products p where p.id = pv.product_id and (${c.var.map(([s, co, t]) => `(p.slug = ${q(s)} and pv.color_name = ${q(co)} and pv.size = ${q(t)})`).join(" or ")});`);
  sql.push(`  select out_order_id into v_id from public.create_order(jsonb_build_array(${items}), ${q(prenoms[i % 2])}, ${q(`Démo ${i + 1}`)}, ${q(c.tel)}, null, ${q(`${10 + i} rue de la Démo`)}, ${q(c.ville)}, ${q(c.gouv)}, ${q(c.ville)}, ${q(`[démo] Commande fictive n°${i + 1} — ne pas appeler`)}, ${q(c.promo)}, null);`);
  const quand = `now() - interval '${c.jours} days' - interval '${(i * 37) % 600} minutes'`;
  sql.push(`  update public.orders set created_at = ${quand} where id = v_id;`);
  sql.push(`  update public.order_status_history set created_at = ${quand} where order_id = v_id;`);
  for (const a of c.appels ?? []) sql.push(`  insert into public.order_calls (order_id, outcome, note, created_at) values (v_id, ${q(a)}, '[démo]', ${quand} + interval '2 hours');`);
  if (c.appels?.length) sql.push(`  update public.orders set call_attempts = ${c.appels.length} where id = v_id;`);
  // Statuts dans l'ordre (les triggers remplissent historique, dates d'expédition/livraison et remettent le stock)
  const cible = c.statut;
  const etapes = cible === "injoignable" ? ["injoignable"] : cible === "annulee" ? ["annulee"] : cible === "livree" || cible === "retournee" ? [...chaine.slice(1), cible] : chaine.slice(1, chaine.indexOf(cible) + 1);
  for (const e of etapes) sql.push(`  update public.orders set status = ${q(e)} where id = v_id;`);
  if (c.suivi) sql.push(`  update public.orders set tracking_number = ${q(c.suivi)} where id = v_id;`);
});
sql.push("end $$;");
sql.push("commit;");
}

const dossier = mkdtempSync(join(tmpdir(), "zs-seed-"));
const fichier = join(dossier, "seed.sql");
writeFileSync(fichier, sql.join("\n"));
try {
  const sortie = execFileSync("npx", ["supabase", "db", "query", "--remote", "--yes", "-f", fichier], { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "pipe"] });
  if (/"_tag":"Error"|ERROR/.test(sortie)) throw new Error(sortie.slice(0, 2000));
  console.log(IMAGES_SEULEMENT ? `✔ Visuels mis à jour (${Object.keys(manifeste).length} images).` : `✔ Seed terminé : ${PRODUITS_DEMO.length} produits, 11 commandes de démo, ${Object.keys(manifeste).length ? "images IA" : "illustrations SVG"}.`);
} catch (e) {
  const err = e as { stdout?: string; stderr?: string; message: string };
  console.error("✖ Seed échoué :", (err.stdout || err.stderr || err.message).slice(0, 3000));
  process.exitCode = 1;
} finally {
  rmSync(dossier, { recursive: true, force: true });
}
