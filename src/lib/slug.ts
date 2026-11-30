/** Slug d'URL : minuscules sans accents, chiffres et tirets (« Robe Été 2026 » → « robe-ete-2026 »). */
export function slugifier(texte: string, enSaisie = false): string {
  const s = texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-/, "");
  // Pendant la frappe on garde le tiret final (« robe- » avant « robe-ete ») ; sinon on le retire
  return (enSaisie ? s : s.replace(/-$/, "")).slice(0, 80);
}
