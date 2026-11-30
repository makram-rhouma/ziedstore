"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type EtatAuth = { message: string; ok?: boolean } | null;

/** N'accepte qu'un chemin interne (évite les redirections ouvertes). */
const suiteSure = (s: FormDataEntryValue | null) => {
  const v = typeof s === "string" ? s : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/compte";
};

const identifiants = z.object({ email: z.email("E-mail invalide"), motDePasse: z.string().min(8, "8 caractères minimum").max(72) });

export async function seConnecter(_: EtatAuth, f: FormData): Promise<EtatAuth> {
  const d = identifiants.safeParse({ email: f.get("email"), motDePasse: f.get("motDePasse") });
  if (!d.success) return { message: d.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: d.data.email, password: d.data.motDePasse });
  if (error) return { message: "E-mail ou mot de passe incorrect." };
  const suite = suiteSure(f.get("suite"));
  // Sans destination précise, un admin arrive directement dans le back-office
  if (suite === "/compte") {
    const { data: admin } = await supabase.rpc("is_admin");
    if (admin) redirect("/admin");
  }
  redirect(suite);
}

export async function sInscrire(_: EtatAuth, f: FormData): Promise<EtatAuth> {
  const d = identifiants.extend({ nom: z.string().trim().min(2, "Nom obligatoire").max(80) })
    .safeParse({ email: f.get("email"), motDePasse: f.get("motDePasse"), nom: f.get("nom") });
  if (!d.success) return { message: d.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email: d.data.email, password: d.data.motDePasse, options: { data: { full_name: d.data.nom } } });
  if (error) return { message: error.message.includes("registered") ? "Un compte existe déjà avec cet e-mail." : "Inscription impossible pour le moment." };
  if (!data.session) return { ok: true, message: "Compte créé ! Confirmez votre e-mail via le lien reçu, puis connectez-vous." };
  redirect(suiteSure(f.get("suite")));
}

export async function seDeconnecter() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
