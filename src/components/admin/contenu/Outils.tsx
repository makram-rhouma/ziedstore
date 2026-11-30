"use client";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { televerserImage } from "@/lib/upload";

export const champ = "h-11 w-full rounded-[10px] border border-ligne bg-noir-3 px-3 text-sm text-texte";

/** Exécute une Server Action, affiche le résultat et rafraîchit la page. */
export function useAction() {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const agir = (f: () => Promise<{ ok: boolean; message?: string }>, succes?: string, apres?: () => void) =>
    demarrer(async () => {
      try {
        const r = await f();
        if (!r.ok) return void toast.error(r.message ?? "Échec");
        if (succes) toast.success(succes);
        apres?.();
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });
  return { enCours, agir };
}

/** Choix d'une image (upload WebP dans le bucket media) avec aperçu. */
export function ChampImage({ label, valeur, onChange, dossier, ratio = "aspect-video" }: { label: string; valeur: string; onChange: (u: string) => void; dossier: string; ratio?: string }) {
  const [envoi, setEnvoi] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <span>{label}</span>
      <label className={`relative grid cursor-pointer place-items-center overflow-hidden rounded-[10px] border border-dashed border-ligne bg-noir-3 ${ratio}`}>
        {valeur ? <Image src={valeur} alt="" fill sizes="400px" unoptimized={valeur.endsWith(".svg")} className="object-cover" /> : <ImagePlus className="size-6 text-muet" />}
        {envoi && <span className="absolute inset-0 grid place-items-center bg-black/50"><Loader2 className="size-6 animate-spin text-or" /></span>}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setEnvoi(true);
          try { onChange(await televerserImage("media", dossier, f)); } catch (err) { toast.error(err instanceof Error ? err.message : "Envoi impossible."); } finally { setEnvoi(false); }
        }} />
      </label>
      {valeur && <button type="button" onClick={() => onChange("")} className="flex items-center gap-1 self-start text-xs text-muet hover:text-[#ff8a73]"><X className="size-3" /> Retirer l&apos;image</button>}
    </div>
  );
}
