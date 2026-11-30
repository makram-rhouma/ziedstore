import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDetailCommande } from "@/lib/admin/commandes";
import { FicheCommande } from "@/components/admin/commandes/FicheCommande";

export const metadata: Metadata = { title: "Commande" };

export default async function PageCommande({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const c = await getDetailCommande(id);
  if (!c) notFound();
  return (
    <div className="px-4 pt-6 lg:px-8">
      <Link href="/admin/commandes" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muet hover:text-texte"><ArrowLeft className="size-4" /> Toutes les commandes</Link>
      <FicheCommande c={c} />
    </div>
  );
}
