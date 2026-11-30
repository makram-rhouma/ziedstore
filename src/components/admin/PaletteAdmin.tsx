"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { rechercheAdmin } from "@/actions/admin-divers";

const COMMANDES: { href: string; label: string; detail?: string }[] = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/a-appeler", label: "File d'appels" },
  { href: "/admin/commandes", label: "Toutes les commandes" },
  { href: "/admin/commandes?statut=confirmee", label: "Commandes confirmées à préparer" },
  { href: "/admin/produits/nouveau", label: "Nouveau produit" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/catalogue", label: "Catégories, codes promo, avis" },
  { href: "/admin/contenu", label: "Contenu du site (slides, bannières, pages)" },
  { href: "/admin/medias", label: "Médiathèque" },
  { href: "/admin/parametres", label: "Paramètres" },
];

/** Palette de commandes (⌘K / Ctrl+K) : navigation, « ZS-1042 », produits. */
export function PaletteAdmin({ ouvert, setOuvert }: { ouvert: boolean; setOuvert: (o: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [trouves, setTrouves] = useState<{ href: string; label: string; detail?: string }[]>([]);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOuvert(true); }
      if (e.key === "Escape") setOuvert(false);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [setOuvert]);
  useEffect(() => {
    const t = setTimeout(() => rechercheAdmin(q).then(setTrouves).catch(() => setTrouves([])), 200);
    return () => clearTimeout(t);
  }, [q]);

  const res = useMemo(() => {
    const n = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    return [...trouves, ...COMMANDES.filter((c) => c.label.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(n))].slice(0, 12);
  }, [q, trouves]);
  const aller = (href: string) => { setOuvert(false); setQ(""); router.push(href); };

  return (
    <AnimatePresence>
      {ouvert && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOuvert(false)} />
          <motion.div role="dialog" aria-modal="true" aria-label="Palette de commandes" className="verre relative w-full max-w-lg overflow-hidden rounded-l shadow-2xl"
            initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
            <div className="flex items-center gap-3 border-b border-ligne px-4">
              <Search className="size-5 text-or" />
              <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setActif(0); }} placeholder="ZS-1042, nouveau produit, paramètres…" aria-label="Commande"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setActif((a) => Math.min(a + 1, res.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => Math.max(a - 1, 0)); }
                  if (e.key === "Enter" && res[actif]) aller(res[actif].href);
                }}
                className="h-14 flex-1 bg-transparent text-texte outline-none placeholder:text-muet" />
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
              {res.map((r, k) => (
                <li key={r.href + r.label} role="option" aria-selected={k === actif}>
                  <button type="button" onMouseEnter={() => setActif(k)} onClick={() => aller(r.href)} className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm ${k === actif ? "bg-or/15 text-or-clair" : ""}`}>
                    <span>{r.label}{r.detail && <span className="ml-2 text-muet">{r.detail}</span>}</span>
                    {k === actif && <CornerDownLeft className="size-4" />}
                  </button>
                </li>
              ))}
              {!res.length && <li className="p-6 text-center text-sm text-muet">Aucun résultat</li>}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
