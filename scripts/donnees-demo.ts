// Catalogue de démonstration partagé par scripts/images (prompts) et scripts/seed.ts.
// `illustration` = fichier de secours public/produits/<illustration>-<couleur>.svg

export type CouleurDemo = { nom: string; hex: string; fichier: "noir" | "blanc" | "beige" | "gris" | "bordeaux" | "olive"; anglais: string };
export type ProduitDemo = {
  slug: string; nom: string; categorie: string; genre: "homme" | "femme" | "unisexe"; prix: number; prixBarre?: number;
  vedette?: boolean; illustration: "hoodie" | "tshirt" | "dress" | "cap" | "sneaker" | "jacket" | "pants";
  objet: string; // description anglaise de l'article pour le prompt (sans la couleur)
  tailles: string[]; couleurs: CouleurDemo[]; description: string; details: string;
};

const C = {
  noir: { nom: "Noir", hex: "#161618", fichier: "noir", anglais: "black" },
  blanc: { nom: "Blanc", hex: "#F7F7F5", fichier: "blanc", anglais: "white" },
  beige: { nom: "Beige", hex: "#E6D8BF", fichier: "beige", anglais: "beige" },
  gris: { nom: "Gris", hex: "#5C5D62", fichier: "gris", anglais: "heather grey" },
  bordeaux: { nom: "Bordeaux", hex: "#5A1E25", fichier: "bordeaux", anglais: "burgundy" },
  olive: { nom: "Olive", hex: "#4E5238", fichier: "olive", anglais: "olive green" },
} satisfies Record<string, CouleurDemo>;

const VETEMENTS = ["S", "M", "L", "XL"];

export const PRODUITS_DEMO: ProduitDemo[] = [
  { slug: "hoodie-signature-zied", nom: "Hoodie Signature Zied", categorie: "homme", genre: "homme", prix: 89, prixBarre: 129, vedette: true, illustration: "hoodie", objet: "premium heavyweight hoodie", tailles: VETEMENTS, couleurs: [C.noir, C.gris, C.beige],
    description: "Le hoodie signature de la maison : molleton épais 400 g, coupe légèrement oversize, couronne brodée fil or sur la poitrine.", details: "80 % coton, 20 % polyester. Lavage à 30 °C, sur l'envers." },
  { slug: "t-shirt-essential-crown", nom: "T-shirt Essential Crown", categorie: "homme", genre: "homme", prix: 45, illustration: "tshirt", objet: "crew neck cotton t-shirt", tailles: VETEMENTS, couleurs: [C.beige, C.blanc, C.noir],
    description: "Le basique premium : jersey dense, col côtelé qui garde sa forme, petite couronne brodée.", details: "100 % coton peigné 220 g. Lavage à 30 °C." },
  { slug: "t-shirt-oversize-femme", nom: "T-shirt Oversize Femme", categorie: "femme", genre: "femme", prix: 49, prixBarre: 65, illustration: "tshirt", objet: "oversized women's t-shirt", tailles: ["XS", "S", "M", "L"], couleurs: [C.blanc, C.beige],
    description: "Coupe ample et épaules tombantes, à porter rentré ou flottant.", details: "100 % coton bio. Lavage à 30 °C." },
  { slug: "robe-midi-elegance", nom: "Robe Midi Élégance", categorie: "femme", genre: "femme", prix: 139, vedette: true, illustration: "dress", objet: "elegant midi dress", tailles: ["XS", "S", "M", "L"], couleurs: [C.bordeaux, C.noir],
    description: "Une robe fluide qui tombe juste, taille marquée, pour les soirées comme pour les mariages.", details: "Viscose fluide, doublée. Nettoyage délicat à 30 °C." },
  { slug: "robe-satin-nuit", nom: "Robe Satin Nuit", categorie: "femme", genre: "femme", prix: 159, illustration: "dress", objet: "satin slip dress", tailles: ["XS", "S", "M", "L"], couleurs: [C.noir, C.olive],
    description: "Satin au tombé liquide et bretelles fines réglables : l'allure du soir, sans effort.", details: "100 % polyester satiné. Lavage à la main." },
  { slug: "casquette-brodee-gold", nom: "Casquette Brodée Gold", categorie: "accessoires", genre: "unisexe", prix: 39, illustration: "cap", objet: "baseball cap with small gold embroidered crown", tailles: ["Unique"], couleurs: [C.noir, C.blanc, C.beige],
    description: "Six panneaux, visière incurvée, couronne brodée fil or. Réglable à l'arrière.", details: "100 % coton sergé. Ne pas laver en machine." },
  { slug: "sneakers-urban-white", nom: "Sneakers Urban", categorie: "chaussures", genre: "unisexe", prix: 189, prixBarre: 229, vedette: true, illustration: "sneaker", objet: "minimalist leather sneakers", tailles: ["39", "40", "41", "42", "43", "44"], couleurs: [C.blanc, C.noir],
    description: "Cuir pleine fleur, semelle cousue, confort toute la journée.", details: "Dessus cuir, doublure cuir, semelle caoutchouc." },
  { slug: "veste-bomber-premium", nom: "Veste Bomber Premium", categorie: "vestes", genre: "homme", prix: 219, illustration: "jacket", objet: "premium bomber jacket", tailles: VETEMENTS, couleurs: [C.noir, C.olive],
    description: "Le bomber chic : nylon mat, doublure satinée, bord-côtes épais.", details: "Extérieur 100 % nylon, doublure polyester. Nettoyage à sec." },
  { slug: "veste-teddy-femme", nom: "Veste Teddy Femme", categorie: "vestes", genre: "femme", prix: 199, illustration: "jacket", objet: "women's cropped teddy jacket", tailles: ["XS", "S", "M", "L"], couleurs: [C.beige, C.noir],
    description: "Douce, chaude et courte : la pièce cosy de l'hiver.", details: "Fausse fourrure bouclette 100 % polyester." },
  { slug: "pantalon-jogger-luxe", nom: "Pantalon Jogger Luxe", categorie: "pantalons", genre: "homme", prix: 79, illustration: "pants", objet: "tapered jogger pants", tailles: VETEMENTS, couleurs: [C.gris, C.noir],
    description: "Le jogger qui se porte en ville : coupe fuselée, molleton peigné, chevilles resserrées.", details: "80 % coton, 20 % polyester." },
  { slug: "pantalon-large-femme", nom: "Pantalon Large Femme", categorie: "pantalons", genre: "femme", prix: 95, illustration: "pants", objet: "women's wide-leg pleated trousers", tailles: ["XS", "S", "M", "L"], couleurs: [C.beige, C.noir],
    description: "Taille haute, plis marqués, jambe large : élégant et confortable.", details: "Polyester et viscose, entretien facile." },
  { slug: "hoodie-zip-femme", nom: "Hoodie Zippé Femme", categorie: "femme", genre: "femme", prix: 99, prixBarre: 119, illustration: "hoodie", objet: "women's zip-up hoodie", tailles: ["XS", "S", "M", "L"], couleurs: [C.gris, C.bordeaux],
    description: "Zip doré, coupe ajustée, capuche doublée : l'indispensable des journées fraîches.", details: "80 % coton, 20 % polyester." },
];

/** Nom de fichier image d'une couleur de produit (generated/<nom>.webp). */
export const nomImage = (p: ProduitDemo, c: CouleurDemo) => `produit-${p.slug}-${c.fichier}`;
