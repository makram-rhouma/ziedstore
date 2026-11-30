"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { GOUVERNORATS, normaliserTel } from "@/lib/format";

type R = { ok: boolean; message?: string };

const schema = z.object({
  label: z.string().trim().max(40),
  first_name: z.string().trim().min(2).max(60),
  last_name: z.string().trim().min(2).max(60),
  phone: z.string().transform((v, c) => normaliserTel(v) ?? (c.addIssue({ code: "custom", message: "Téléphone invalide" }), "")),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(80),
  governorate: z.enum(GOUVERNORATS, { message: "Gouvernorat invalide" }),
});

/** Les règles RLS limitent chaque client à ses propres adresses. */
export async function ajouterAdresse(f: FormData): Promise<R> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Connectez-vous." };
  const v = schema.safeParse(Object.fromEntries(f));
  if (!v.success) return { ok: false, message: v.error.issues[0].message };
  const { error } = await supabase.from("addresses").insert({ ...v.data, label: v.data.label || null, delegation: v.data.city, user_id: user.id });
  if (error) return { ok: false, message: error.message };
  revalidatePath("/compte");
  return { ok: true };
}

export async function supprimerAdresse(id: string): Promise<R> {
  const supabase = await createClient();
  if (!z.uuid().safeParse(id).success) return { ok: false };
  const { error } = await supabase.from("addresses").delete().eq("id", id);
  revalidatePath("/compte");
  return { ok: !error, message: error?.message };
}

/** Adresses du client connecté (pré-remplissage du checkout) ; [] pour un visiteur. */
export async function mesAdresses() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from("addresses").select("id, label, first_name, last_name, phone, address, city, governorate").order("created_at", { ascending: false });
  return data ?? [];
}
