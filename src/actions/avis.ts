"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

/** Avis d'un client connecté : enregistré « en attente », publié après modération dans l'admin. */
export async function deposerAvis(productId: string, note: number, commentaire: string): Promise<{ ok: boolean; message: string }> {
  const v = z.object({ productId: z.uuid(), note: z.number().int().min(1).max(5), commentaire: z.string().trim().min(5, "Quelques mots de plus ?").max(800) }).safeParse({ productId, note, commentaire });
  if (!v.success) return { ok: false, message: v.error.issues[0].message };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Connectez-vous pour laisser un avis." };
  const { data: profil } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const nom = (profil?.full_name || user.email?.split("@")[0] || "Client").split(" ").map((m, i) => (i === 0 ? m : `${m[0]}.`)).join(" ");
  const { error } = await supabase.from("reviews").insert({ product_id: v.data.productId, user_id: user.id, author_name: nom.slice(0, 40), rating: v.data.note, comment: v.data.commentaire, is_approved: false });
  if (error) return { ok: false, message: "Avis non enregistré, réessayez." };
  return { ok: true, message: "Merci ! Votre avis sera publié après vérification." };
}
