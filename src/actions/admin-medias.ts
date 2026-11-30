"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/server";

type R = { ok: true } | { ok: false; message: string };

/** Suppression définitive d'un fichier (confirmée côté interface). */
export async function supprimerFichier(bucket: string, chemin: string): Promise<R> {
  const supabase = await requireAdmin();
  const v = z.object({ bucket: z.enum(["media", "products"]), chemin: z.string().min(3).max(300).regex(/^[\w\-./]+$/).refine((c) => !c.includes("..")) }).safeParse({ bucket, chemin });
  if (!v.success) return { ok: false, message: "Fichier invalide." };
  const { error } = await supabase.storage.from(v.data.bucket).remove([v.data.chemin]);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/medias");
  return { ok: true };
}

/** Comptes admin (RPC de la migration 6). */
export async function definirRole(email: string, role: "admin" | "customer"): Promise<R> {
  const supabase = await requireAdmin();
  const v = z.object({ email: z.email(), role: z.enum(["admin", "customer"]) }).safeParse({ email, role });
  if (!v.success) return { ok: false, message: "E-mail invalide." };
  const { error } = await supabase.rpc("admin_definir_role", { p_email: v.data.email, p_role: v.data.role });
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/parametres");
  return { ok: true };
}
