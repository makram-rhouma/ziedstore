"use client";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { enregistrerPhotos } from "@/actions/admin-produits";
import { televerserImage } from "@/lib/upload";
import { Triable } from "@/components/admin/Triable";

export type Photo = { url: string; color_name: string | null };

/**
 * Upload multiple par glisser-déposer, recadrage 4:5 optionnel, réordonnancement, photo par couleur.
 * Sans `id` (création), les photos remontent via `onChange` et sont rattachées au produit à sa création.
 */
export function Photos({ id, initiales, couleurs, onChange, dossier }: { id: string | null; initiales: Photo[]; couleurs: string[]; onChange?: (p: Photo[]) => void; dossier?: string }) {
  const router = useRouter();
  const [photos, setPhotos] = useState(initiales);
  const [envoi, setEnvoi] = useState(0);
  const [survol, setSurvol] = useState(false);
  const [recadrer, setRecadrer] = useState(true);
  const [enCours, demarrer] = useTransition();
  const entree = useRef<HTMLInputElement>(null);
  const modifie = JSON.stringify(photos) !== JSON.stringify(initiales);
  useEffect(() => {
    onChange?.(photos);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- remonte seulement quand la liste change
  }, [photos]);

  async function ajouter(fichiers: FileList | File[]) {
    const liste = [...fichiers].slice(0, 20);
    setEnvoi((n) => n + liste.length);
    await Promise.all(
      liste.map(async (f) => {
        try {
          const url = await televerserImage("products", id ?? dossier ?? "nouveau", f, recadrer);
          setPhotos((p) => [...p, { url, color_name: null }]);
        } catch (e) {
          toast.error(e instanceof Error ? e.message : "Envoi impossible.");
        } finally {
          setEnvoi((n) => n - 1);
        }
      }),
    );
  }

  const enregistrer = () =>
    demarrer(async () => {
      if (!id) return;
      const r = await enregistrerPhotos(id, photos);
      if (!r.ok) return void toast.error(r.message);
      toast.success("Photos enregistrées");
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setSurvol(true); }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => { e.preventDefault(); setSurvol(false); ajouter(e.dataTransfer.files); }}
        className={`flex flex-col items-center gap-2 rounded-m border-2 border-dashed p-6 text-center transition ${survol ? "border-or bg-or/10" : "border-ligne"}`}
      >
        <ImagePlus className="size-8 text-or" />
        <p className="text-sm">Glissez vos photos ici ou</p>
        <button type="button" onClick={() => entree.current?.click()} className="h-10 rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">Choisir des fichiers</button>
        <input ref={entree} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => e.target.files && ajouter(e.target.files)} />
        <label className="mt-1 flex items-center gap-2 text-xs text-muet">
          <input type="checkbox" checked={recadrer} onChange={(e) => setRecadrer(e.target.checked)} className="accent-[#D4A853]" /> Recadrer au format 4:5 (fiche produit)
        </label>
        <p className="text-xs text-muet">Converties en WebP et réduites à 1600 px automatiquement.</p>
        {envoi > 0 && <p className="flex items-center gap-2 text-sm text-or-clair"><Loader2 className="size-4 animate-spin" /> Envoi de {envoi} photo(s)…</p>}
      </div>

      {photos.length > 0 && (
        <Triable
          items={photos}
          cle={(p) => p.url}
          onChange={setPhotos}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
          rendu={(p, poignee) => (
            <div className="overflow-hidden rounded-m border border-ligne bg-noir-3">
              <div className="relative aspect-[4/5] bg-carte">
                <Image src={p.url} alt="" fill sizes="200px" unoptimized={p.url.endsWith(".svg")} className={p.url.endsWith(".svg") ? "object-contain p-3" : "object-cover"} />
                <div className="absolute left-2 top-2">{poignee}</div>
                {photos[0] === p && <span className="absolute bottom-2 left-2 rounded-[6px] bg-or px-2 py-0.5 text-[11px] font-bold text-encre">Principale</span>}
                <button type="button" onClick={() => setPhotos((l) => l.filter((x) => x !== p))} aria-label="Retirer la photo" className="absolute right-2 top-2 grid size-9 place-items-center rounded-[8px] bg-black/60 text-[#ff8a73]">
                  <Trash2 className="size-4" />
                </button>
              </div>
              <select value={p.color_name ?? ""} aria-label="Couleur de la photo" onChange={(e) => setPhotos((l) => l.map((x) => (x === p ? { ...x, color_name: e.target.value || null } : x)))}
                className="h-10 w-full border-t border-ligne bg-noir-3 px-2 text-sm">
                <option value="">Toutes les couleurs</option>
                {couleurs.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          )}
        />
      )}
      {id && (
        <button type="button" disabled={!modifie || enCours || envoi > 0} onClick={enregistrer} className="h-11 self-start rounded-[10px] bg-or-grad px-5 font-semibold text-[#1A1407] disabled:opacity-40">
        Enregistrer les photos
      </button>
      )}
    </div>
  );
}
