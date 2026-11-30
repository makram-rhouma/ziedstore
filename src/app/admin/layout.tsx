import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { createClient } from "@/lib/supabase/server";
import { getCompteurs } from "@/lib/admin/commandes";
import { Coquille } from "@/components/admin/Coquille";

export const metadata: Metadata = { title: { default: "Administration", template: "%s · Admin Zied Store" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Garde serveur (en plus du middleware) : seuls les profils admin entrent. */
export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?suite=/admin");
  const { data: estAdmin } = await supabase.rpc("is_admin");
  if (!estAdmin) redirect("/compte");
  const [{ aAppeler }, { data: profil }] = await Promise.all([getCompteurs(), supabase.from("profiles").select("full_name").eq("id", user.id).single()]);

  return (
    <Coquille aAppeler={aAppeler} nom={profil?.full_name || user.email || "Admin"}>
      {children}
      <Toaster position="top-center" richColors theme="dark" />
    </Coquille>
  );
}
