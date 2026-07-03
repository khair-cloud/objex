import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./types";

let client: SupabaseClient<Database> | null = null;

/**
 * Client Supabase réservé au serveur (Server Actions / Route Handlers).
 *
 * Utilise la clé `service_role`, qui ne doit JAMAIS être exposée au navigateur
 * (cf. architecture.md §1) : tous les accès base passent par le serveur, et le
 * mot de passe du middleware reste l'unique porte d'entrée.
 */
export function getSupabaseServerClient(): SupabaseClient<Database> {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définis dans .env.local",
    );
  }

  client = createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return client;
}
