import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Client sans cookies pour les lectures publiques (catalogue, CMS) : les pages
 * restent statiques/ISR. Les règles RLS du rôle anon s'appliquent.
 */
export const supabasePublic = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
