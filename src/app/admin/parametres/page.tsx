import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { EnTete } from "@/components/admin/EnTete";
import { Onglets } from "@/components/admin/Onglets";
import { ComptesAdmin, FormParametres } from "@/components/admin/Parametres";

export const metadata: Metadata = { title: "Paramètres" };

export default async function Parametres({ searchParams }: { searchParams: Promise<{ onglet?: string }> }) {
  const { onglet = "boutique" } = await searchParams;
  const supabase = await requireAdmin();
  const [{ data: s }, { data: comptes }, { data: { user } }] = await Promise.all([
    supabase.from("store_settings").select("*").eq("id", 1).single(),
    onglet === "comptes" ? supabase.rpc("admin_comptes") : Promise.resolve({ data: [] }),
    supabase.auth.getUser(),
  ]);

  return (
    <>
      <EnTete titre="Paramètres" sous="Boutique, facture, livraison, comptes" />
      <Onglets base="/admin/parametres" actif={onglet} onglets={[["boutique", "Boutique"], ["comptes", "Comptes admin"]]} />
      <div className="verre mx-4 rounded-m p-4 sm:p-5 lg:mx-8">
        {onglet === "comptes" ? (
          <ComptesAdmin comptes={comptes ?? []} moi={user?.id ?? ""} />
        ) : s ? (
          <FormParametres initial={{
            store_name: s.store_name, slogan: s.slogan ?? "", phone: s.phone ?? "", whatsapp: s.whatsapp ?? "", email: s.email ?? "", address: s.address ?? "",
            instagram_url: s.instagram_url ?? "", facebook_url: s.facebook_url ?? "", tiktok_url: s.tiktok_url ?? "", matricule_fiscal: s.matricule_fiscal ?? "", rne: s.rne ?? "",
            free_shipping_threshold: s.free_shipping_threshold, shipping_fee: s.shipping_fee, return_days: s.return_days, low_stock_threshold: s.low_stock_threshold,
            carrier_name: s.carrier_name, carrier_phone: s.carrier_phone ?? "",
          }} />
        ) : null}
      </div>
    </>
  );
}
