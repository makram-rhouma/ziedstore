"use client";
import Image from "next/image";
import Link from "next/link";
import { Copy, Eye, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { basculerProduit, dupliquerProduit, supprimerProduit } from "@/actions/admin-produits";
import { formatPrix } from "@/lib/format";

type P = { id: string; name: string; slug: string; price: number; is_published: boolean; is_featured: boolean; image: string | null; stock: number; categorie: string | null; nbVariantes: number };

function Interrupteur({ actif, label, onChange }: { actif: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={actif} aria-label={label} onClick={() => onChange(!actif)}
      className={`relative h-7 w-12 flex-none rounded-full transition-colors ${actif ? "bg-or" : "bg-noir-3 ring-1 ring-ligne"}`}>
      <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-transform ${actif ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

export function ListeProduits({ produits, seuil }: { produits: P[]; seuil: number }) {
  const router = useRouter();
  const [enCours, demarrer] = useTransition();
  const agir = (f: () => Promise<{ ok: boolean; message?: string }>, succes: string) =>
    demarrer(async () => {
      try {
        const r = await f();
        if (!r.ok) return void toast.error(r.message ?? "Échec");
        toast.success(succes);
        router.refresh();
      } catch {
        toast.error("Action refusée.");
      }
    });

  if (!produits.length) return <p className="mx-4 rounded-m border border-dashed border-ligne p-10 text-center text-muet lg:mx-8">Aucun produit. Créez le premier ou importez un CSV.</p>;

  return (
    <ul className={`grid gap-2 px-4 lg:px-8 ${enCours ? "opacity-70" : ""}`}>
      {produits.map((p, k) => (
        <li key={p.id} style={{ animationDelay: `${Math.min(k, 15) * 30}ms` }} className="flex animate-[apparaitre_.35s_both] flex-wrap items-center gap-3 rounded-m border border-ligne bg-noir-2 p-3">
          <Link href={`/admin/produits/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
            <span className="relative size-16 flex-none overflow-hidden rounded-[10px] bg-carte">
              {p.image && <Image src={p.image} alt="" fill sizes="64px" unoptimized={p.image.endsWith(".svg")} className={p.image.endsWith(".svg") ? "object-contain p-1" : "object-cover"} />}
            </span>
            <span className="min-w-0">
              <b className="block truncate">{p.name}</b>
              <span className="text-sm text-muet">{p.categorie ?? "Sans catégorie"} · {formatPrix(Number(p.price))}</span>
              <span className={`block text-xs ${p.stock === 0 ? "text-[#ff8a73]" : p.stock <= seuil ? "text-amber-300" : "text-muet"}`}>
                Stock {p.stock} · {p.nbVariantes} variante{p.nbVariantes > 1 ? "s" : ""}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-xs text-muet"><Eye className="size-4" /><Interrupteur actif={p.is_published} label={`Publier ${p.name}`} onChange={(v) => agir(() => basculerProduit(p.id, "is_published", v), v ? "Publié" : "Masqué")} /></span>
            <span className="flex items-center gap-2 text-xs text-muet"><Star className="size-4" /><Interrupteur actif={p.is_featured} label={`Mettre en avant ${p.name}`} onChange={(v) => agir(() => basculerProduit(p.id, "is_featured", v), v ? "Mis en avant" : "Retiré des vedettes")} /></span>
            <button type="button" onClick={() => agir(async () => { const r = await dupliquerProduit(p.id); if (r.ok) router.push(`/admin/produits/${r.id}`); return r; }, "Copie créée (brouillon)")}
              className="grid size-10 place-items-center rounded-[8px] border border-ligne" aria-label={`Dupliquer ${p.name}`}><Copy className="size-4" /></button>
            <button type="button" onClick={() => confirm(`Supprimer définitivement « ${p.name} » ? Ses photos, variantes et avis seront supprimés. Les commandes passées restent intactes.`) && agir(() => supprimerProduit(p.id), "Produit supprimé")}
              className="grid size-10 place-items-center rounded-[8px] border border-promo/40 text-[#ff8a73]" aria-label={`Supprimer ${p.name}`}><Trash2 className="size-4" /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}
