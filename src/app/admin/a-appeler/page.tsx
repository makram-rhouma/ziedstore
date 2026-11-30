import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PhoneCall } from "lucide-react";
import { getDetailCommande, getFileAppels } from "@/lib/admin/commandes";
import { formatPrix } from "@/lib/format";
import { EnTete } from "@/components/admin/EnTete";
import { FicheCommande, Pastille } from "@/components/admin/commandes/FicheCommande";
import { TirerPourRafraichir } from "@/components/admin/TirerPourRafraichir";

export const metadata: Metadata = { title: "À appeler" };

const depuis = (d: string) => {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} j`;
};

export default async function AAppeler({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const file = await getFileAppels();
  const choisi = id ?? file[0]?.id;
  const detail = choisi ? await getDetailCommande(choisi) : null;
  const index = file.findIndex((c) => c.id === choisi);
  const suivant = file[index + 1] ? `/admin/a-appeler?id=${file[index + 1].id}` : "/admin/a-appeler";

  return (
    <TirerPourRafraichir>
      <EnTete titre="File d'appels" sous={`${file.length} commande${file.length > 1 ? "s" : ""} à confirmer · les plus anciennes d'abord`} />
      {!file.length ? (
        <div className="mx-4 grid place-items-center gap-3 rounded-l border border-dashed border-ligne py-20 text-center lg:mx-8">
          <PhoneCall className="size-10 text-or" />
          <p className="text-lg font-semibold">Aucune commande à appeler</p>
          <p className="font-script text-3xl text-or-clair">Yaatik saha !</p>
        </div>
      ) : (
        <div className="grid gap-4 px-4 lg:grid-cols-[340px_1fr] lg:px-8">
          <ol className={`flex flex-col gap-2 ${id ? "hidden lg:flex" : ""}`}>
            {file.map((c, k) => (
              <li key={c.id} style={{ animationDelay: `${Math.min(k, 12) * 40}ms` }} className="animate-[apparaitre_.4s_both]">
                <Link href={`/admin/a-appeler?id=${c.id}`} aria-current={c.id === choisi ? "true" : undefined}
                  className={`flex flex-col gap-1 rounded-m border p-3 transition ${c.id === choisi ? "border-or/60 bg-or/10" : "border-ligne bg-noir-2 hover:border-or/30"}`}>
                  <span className="flex items-center justify-between gap-2">
                    <b className="font-titre tracking-widest">{c.order_number}</b>
                    <Pastille statut={c.status} />
                  </span>
                  <span className="text-sm">{c.customer_name} · {c.governorate}</span>
                  <span className="flex justify-between text-xs text-muet">
                    <span>il y a {depuis(c.created_at)}{c.call_attempts > 0 && ` · ${c.call_attempts} tentative${c.call_attempts > 1 ? "s" : ""}`}</span>
                    <b className="text-or-clair">{formatPrix(Number(c.total))}</b>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className={id ? "" : "hidden lg:block"}>
            {id && <Link href="/admin/a-appeler" className="mb-3 flex min-h-11 items-center gap-2 text-sm text-muet lg:hidden"><ArrowLeft className="size-4" /> Retour à la file</Link>}
            {detail ? <FicheCommande c={detail} suivant={suivant} /> : <p className="text-muet">Commande introuvable.</p>}
          </div>
        </div>
      )}
    </TirerPourRafraichir>
  );
}
