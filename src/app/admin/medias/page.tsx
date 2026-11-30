import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { Mediatheque } from "@/components/admin/Mediatheque";

export const metadata: Metadata = { title: "Médiathèque" };

type Supa = Awaited<ReturnType<typeof requireAdmin>>;

/** Parcourt un bucket (dossiers sur 3 niveaux au plus). */
async function lister(supabase: Supa, bucket: "media" | "products", dossier = "", profondeur = 0): Promise<{ bucket: string; chemin: string; url: string; taille: number; date: string | null }[]> {
  const { data } = await supabase.storage.from(bucket).list(dossier, { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
  const res = await Promise.all(
    (data ?? []).map(async (o) => {
      const chemin = dossier ? `${dossier}/${o.name}` : o.name;
      if (!o.id) return profondeur < 3 ? lister(supabase, bucket, chemin, profondeur + 1) : []; // dossier
      if (o.name === ".emptyFolderPlaceholder") return [];
      return [{ bucket, chemin, url: supabase.storage.from(bucket).getPublicUrl(chemin).data.publicUrl, taille: Number(o.metadata?.size ?? 0), date: o.created_at }];
    }),
  );
  return res.flat();
}

export default async function Medias() {
  const supabase = await requireAdmin();
  const fichiers = (await Promise.all([lister(supabase, "media"), lister(supabase, "products")])).flat().sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return (
    <>
      <EnTete titre="Médiathèque" sous="Fichiers des buckets media et products" />
      <div className="verre mx-4 rounded-m p-4 sm:p-5 lg:mx-8"><Mediatheque fichiers={fichiers} /></div>
    </>
  );
}
