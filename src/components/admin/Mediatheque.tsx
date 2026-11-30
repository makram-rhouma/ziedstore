"use client";
import Image from "next/image";
import { Box, Copy, Loader2, Trash2, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { supprimerFichier } from "@/actions/admin-medias";
import { televerserImage } from "@/lib/upload";
import { useAction } from "./contenu/Outils";

type Fichier = { bucket: string; chemin: string; url: string; taille: number; date: string | null };
const ko = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} Mo` : `${Math.round(n / 1e3)} Ko`);

export function Mediatheque({ fichiers }: { fichiers: Fichier[] }) {
  const { agir } = useAction();
  const [q, setQ] = useState("");
  const [bucket, setBucket] = useState<"tous" | "media" | "products">("tous");
  const [envoi, setEnvoi] = useState(0);
  const liste = useMemo(() => fichiers.filter((f) => (bucket === "tous" || f.bucket === bucket) && f.chemin.toLowerCase().includes(q.toLowerCase())), [fichiers, q, bucket]);

  async function envoyer(fs: FileList) {
    setEnvoi(fs.length);
    for (const f of [...fs]) {
      try { await televerserImage("media", "bibliotheque", f); } catch (e) { toast.error(e instanceof Error ? e.message : "Envoi impossible."); }
      setEnvoi((n) => n - 1);
    }
    agir(async () => ({ ok: true }), "Fichiers ajoutés");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un fichier…" aria-label="Rechercher" className="h-11 w-full max-w-xs rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm" />
        <select value={bucket} onChange={(e) => setBucket(e.target.value as "tous")} aria-label="Dossier" className="h-11 rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm">
          <option value="tous">Tous</option><option value="media">Site (media)</option><option value="products">Produits</option>
        </select>
        <label className="ml-auto flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">
          {envoi ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} {envoi ? `Envoi (${envoi})…` : "Ajouter des images"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => e.target.files && envoyer(e.target.files)} />
        </label>
      </div>
      <p className="text-xs text-muet">{liste.length} fichier(s) · converties en WebP et réduites à 1600 px à l&apos;envoi.</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {liste.map((f) => (
          <li key={f.bucket + f.chemin} className="overflow-hidden rounded-m border border-ligne bg-noir-2">
            <div className="relative aspect-square bg-carte">
              {/\.(webp|png|jpe?g|avif|svg)$/i.test(f.chemin) ? <Image src={f.url} alt="" fill sizes="200px" className="object-cover" /> : <span className="grid size-full place-items-center text-gris"><Box className="size-8" /></span>}
            </div>
            <div className="flex items-center gap-1 p-2 text-xs">
              <span className="min-w-0 flex-1 truncate" title={f.chemin}>{f.chemin.split("/").pop()}<span className="block text-muet">{ko(f.taille)}</span></span>
              <button type="button" onClick={() => navigator.clipboard.writeText(f.url).then(() => toast.success("Lien copié"))} className="grid size-9 place-items-center" aria-label="Copier le lien"><Copy className="size-4" /></button>
              <button type="button" onClick={() => confirm(`Supprimer définitivement ${f.chemin} ?\nS'il est utilisé sur le site, l'image disparaîtra.`) && agir(() => supprimerFichier(f.bucket, f.chemin), "Fichier supprimé")}
                className="grid size-9 place-items-center text-[#ff8a73]" aria-label="Supprimer"><Trash2 className="size-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
