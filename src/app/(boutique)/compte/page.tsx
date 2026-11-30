import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, LogOut, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { seDeconnecter } from "@/actions/auth";
import { formatPrix } from "@/lib/format";
import { Adresses } from "@/components/compte/Adresses";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

const STATUTS: Record<string, string> = {
  nouvelle: "Reçue", injoignable: "À rappeler", confirmee: "Confirmée", prete: "Préparée",
  expediee: "Expédiée", livree: "Livrée", annulee: "Annulée", retournee: "Retournée",
};

export default async function Compte() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?suite=/compte");
  const [{ data: profil }, { data: commandes }, { data: adresses }] = await Promise.all([
    supabase.from("profiles").select("full_name, role").eq("id", user.id).single(),
    supabase.from("orders").select("id, order_number, status, total, created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("addresses").select("id, label, first_name, last_name, phone, address, city, governorate").order("created_at", { ascending: false }),
  ]);

  return (
    <div className="min-h-[70vh] bg-creme px-4 py-12 text-encre">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-script text-4xl text-or-sombre">Marhba bik</p>
            <h1 className="text-3xl font-extrabold uppercase tracking-tight">{profil?.full_name || user.email}</h1>
          </div>
          <div className="flex gap-2">
            {profil?.role === "admin" && <Link href="/admin" className="inline-flex h-11 items-center rounded-[10px] bg-or-grad px-4 text-sm font-semibold text-[#1A1407]">Administration</Link>}
            <Link href="/compte/favoris" className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-encre px-4 text-sm font-semibold"><Heart className="size-4" /> Favoris</Link>
            <form action={seDeconnecter}><button className="inline-flex h-11 items-center gap-2 rounded-[10px] px-4 text-sm font-semibold text-gris hover:text-encre"><LogOut className="size-4" /> Déconnexion</button></form>
          </div>
        </div>
        <section className="rounded-l bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Package className="size-5" /> Mes commandes</h2>
          {commandes?.length ? (
            <ul className="divide-y divide-black/10">
              {commandes.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="font-titre tracking-widest">{c.order_number}</span>
                  <span className="text-sm text-gris">{new Date(c.created_at).toLocaleDateString("fr-TN")}</span>
                  <span className="rounded-full bg-or/15 px-3 py-1 text-xs font-semibold text-or-sombre">{STATUTS[c.status] ?? c.status}</span>
                  <span className="font-semibold">{formatPrix(Number(c.total))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gris">Aucune commande pour l&apos;instant. <Link href="/boutique" className="font-semibold text-encre underline underline-offset-4">Découvrir la boutique</Link></p>
          )}
        </section>
        <section className="rounded-l bg-white p-6">
          <h2 className="mb-4 text-lg font-bold">Mes adresses</h2>
          <Adresses adresses={adresses ?? []} />
        </section>
      </div>
    </div>
  );
}
