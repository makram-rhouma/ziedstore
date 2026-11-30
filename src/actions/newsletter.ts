"use server";
import { createClient } from "@/lib/supabase/server";

export type EtatNewsletter = { ok: boolean; message: string } | null;

export async function inscrireNewsletter(_: EtatNewsletter, form: FormData): Promise<EtatNewsletter> {
  if (form.get("site")) return { ok: true, message: "Merci !" }; // honeypot rempli : robot
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return { ok: false, message: "Adresse e-mail invalide." };
  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email });
  if (error && error.code !== "23505") return { ok: false, message: "Inscription impossible, réessayez plus tard." };
  return { ok: true, message: "Bienvenue dans le cercle Zied !" };
}
