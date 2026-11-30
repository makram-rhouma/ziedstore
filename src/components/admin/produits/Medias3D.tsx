"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Loader2, RotateCw, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { enregistrer3D } from "@/actions/admin-produits";
import { televerser, televerserImage } from "@/lib/upload";
import { Triable } from "@/components/admin/Triable";

const Viewer3D = dynamic(() => import("@/components/produit/Viewer3D").then((m) => m.Viewer3D), { ssr: false });

/** Modèle .glb (bucket media, aperçu immédiat) et série 360° réordonnable. */
export function Medias3D({ id, nom, modele: m0, spin: s0 }: { id: string; nom: string; modele: string | null; spin: string[] }) {
  const router = useRouter();
  const [modele, setModele] = useState(m0);
  const [spin, setSpin] = useState(s0);
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const modifie = modele !== m0 || JSON.stringify(spin) !== JSON.stringify(s0);

  async function envoyerGlb(f: File) {
    if (!f.name.toLowerCase().endsWith(".glb")) return void toast.error("Choisissez un fichier .glb");
    if (f.size > 40 * 1024 * 1024) return void toast.error("40 Mo maximum.");
    setEnvoi("Envoi du modèle 3D…");
    try {
      setModele(await televerser("media", `3d/${id}`, f, "glb"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible.");
    } finally {
      setEnvoi(null);
    }
  }
  async function envoyerSpin(fichiers: FileList) {
    // Ordre des noms de fichier (01.jpg, 02.jpg…) = ordre de rotation
    const liste = [...fichiers].sort((a, b) => a.name.localeCompare(b.name, "fr", { numeric: true })).slice(0, 72);
    setEnvoi(`Envoi de ${liste.length} vues 360°…`);
    try {
      const urls: string[] = [];
      for (const f of liste) urls.push(await televerserImage("media", `360/${id}`, f));
      setSpin((s) => [...s, ...urls]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible.");
    } finally {
      setEnvoi(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h3 className="flex items-center gap-2 font-semibold"><Box className="size-4 text-or" /> Modèle 3D (.glb)</h3>
          <div className="aspect-square overflow-hidden rounded-m border border-ligne">
            {modele ? <Viewer3D src={modele} nom={nom} /> : <div className="grid size-full place-items-center text-sm text-muet">Aucun modèle</div>}
          </div>
          <div className="flex gap-2">
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-[8px] border border-ligne px-3 text-sm">
              <Upload className="size-4" /> {modele ? "Remplacer" : "Envoyer un .glb"}
              <input type="file" accept=".glb,model/gltf-binary" hidden onChange={(e) => e.target.files?.[0] && envoyerGlb(e.target.files[0])} />
            </label>
            {modele && <button type="button" onClick={() => setModele(null)} className="flex h-10 items-center gap-2 rounded-[8px] px-3 text-sm text-[#ff8a73]"><Trash2 className="size-4" /> Retirer</button>}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="flex items-center gap-2 font-semibold"><RotateCw className="size-4 text-or" /> Série 360° ({spin.length} vues)</h3>
          <p className="text-xs text-muet">Utilisée seulement s&apos;il n&apos;y a pas de modèle 3D. Idéalement 24 à 36 photos prises en tournant autour du vêtement, nommées dans l&apos;ordre.</p>
          <label className="flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[8px] border border-ligne px-3 text-sm">
            <Upload className="size-4" /> Ajouter des vues
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => e.target.files && envoyerSpin(e.target.files)} />
          </label>
          {spin.length > 0 && (
            <Triable items={spin} cle={(u) => u} onChange={setSpin} className="grid grid-cols-4 gap-2 sm:grid-cols-6"
              rendu={(u, poignee) => (
                <div className="relative aspect-square overflow-hidden rounded-[8px] bg-carte">
                  <Image src={u} alt="" fill sizes="80px" className="object-contain" />
                  <div className="absolute left-1 top-1 scale-75">{poignee}</div>
                  <button type="button" onClick={() => setSpin((s) => s.filter((x) => x !== u))} aria-label="Retirer la vue" className="absolute right-1 top-1 grid size-7 place-items-center rounded-[6px] bg-black/60 text-[#ff8a73]"><Trash2 className="size-3.5" /></button>
                </div>
              )}
            />
          )}
        </div>
      </div>
      {envoi && <p className="flex items-center gap-2 text-sm text-or-clair"><Loader2 className="size-4 animate-spin" /> {envoi}</p>}
      <button type="button" disabled={!modifie || enCours || !!envoi} className="h-11 self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-40"
        onClick={() => demarrer(async () => { const r = await enregistrer3D(id, modele, spin); if (!r.ok) return void toast.error(r.message); toast.success("3D / 360° enregistrés"); router.refresh(); })}>
        Enregistrer la 3D / 360°
      </button>
    </div>
  );
}
