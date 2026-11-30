"use server";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { supabasePublic } from "@/lib/supabase/public";
import { schemaCommande, schemaLignes, type DonneesCommande } from "@/lib/schema-commande";

type Resultat = { ok: true; numero: string; total: number } | { ok: false; message: string };

// shortcut: limite en mémoire par instance serverless ; la vraie barrière est le trigger SQL (3 commandes/heure/téléphone). Passer à Upstash/Redis si du spam passe.
const tentatives = new Map<string, number[]>();
function tropDeTentatives(ip: string) {
  const maintenant = Date.now();
  const recentes = (tentatives.get(ip) ?? []).filter((t) => maintenant - t < 10 * 60_000);
  recentes.push(maintenant);
  tentatives.set(ip, recentes);
  return recentes.length > 5;
}

export async function passerCommande(donnees: DonneesCommande, lignes: unknown, promo: string | null, piege: string): Promise<Resultat> {
  // Honeypot : un humain ne remplit pas ce champ invisible
  if (piege) return { ok: false, message: "Commande refusée." };

  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  if (tropDeTentatives(ip)) return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes ou contactez-nous sur WhatsApp." };

  const f = schemaCommande.safeParse(donnees);
  if (!f.success) return { ok: false, message: f.error.issues[0]?.message ?? "Formulaire invalide." };
  const l = schemaLignes.safeParse(lignes);
  if (!l.success) return { ok: false, message: "Votre panier est vide ou invalide." };
  const d = f.data;

  // Client connecté : la commande est rattachée à son compte (auth.uid() dans la RPC)
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const client = user ? supabase : supabasePublic;

  const { data, error } = await client.rpc("create_order", {
    p_items: l.data,
    p_first_name: d.prenom,
    p_last_name: d.nom,
    p_phone: d.telephone,
    p_phone2: d.telephone2, // "" devient NULL dans la RPC
    p_address: d.adresse,
    p_city: d.ville,
    p_governorate: d.gouvernorat,
    p_delegation: d.ville,
    p_note: d.note || undefined,
    p_promo_code: promo?.slice(0, 40) || undefined,
    p_email: d.email || user?.email || undefined,
  });
  if (error) {
    // Messages métier levés par la fonction SQL (stock, téléphone, limite…) : sûrs à afficher
    const connus = ["Stock insuffisant", "Article introuvable", "Numéro de téléphone", "Trop de commandes", "Panier vide", "Quantité invalide"];
    return { ok: false, message: connus.some((c) => error.message.includes(c)) ? error.message : "La commande n'a pas pu être enregistrée. Réessayez." };
  }
  const r = data?.[0];
  if (!r) return { ok: false, message: "La commande n'a pas pu être enregistrée." };
  return { ok: true, numero: r.out_order_number, total: Number(r.out_total) };
}

/** Suivi public : numéro de commande + téléphone (RPC track_order). */
export async function suivreCommande(numero: string, telephone: string) {
  const n = numero.trim().toUpperCase().slice(0, 20);
  const t = telephone.replace(/\D/g, "").slice(-8);
  if (!/^ZS-\d+$/.test(n) || t.length !== 8) return null;
  const { data } = await supabasePublic.rpc("track_order", { p_order_number: n, p_phone: t });
  return data?.[0] ?? null;
}
