/**
 * Client Supabase admin (service_role).
 * À utiliser uniquement côté serveur pour des opérations privilégiées
 * (ex: créer des utilisateurs via auth.admin.createUser).
 * Ne jamais exposer SUPABASE_SERVICE_ROLE_KEY au client.
 */
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
}
