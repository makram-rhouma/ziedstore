import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Settings = Database["public"]["Tables"]["store_settings"]["Row"];

/** Paramètres de la boutique (une seule ligne), mis en cache pour la requête. */
export const getSettings = cache(async (): Promise<Settings> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("store_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(`Paramètres introuvables : ${error.message}`);
  return data;
});
