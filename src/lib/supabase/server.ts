import { createServerClient } from "@supabase/ssr";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        // À utiliser dans un Server Component / Route Handler avec les cookies de la requête
        return [];
      },
      setAll() {},
    },
  });
}

/**
 * Helper pour les Route Handlers / Server Actions avec les cookies de la requête.
 * Utiliser getSupabaseServerClient(cookieStore) quand vous avez accès aux cookies.
 */
export function getSupabaseServerClient(cookieStore: { getAll: () => { name: string; value: string }[]; setAll: (cookies: { name: string; value: string; options?: Record<string, unknown> }[]) => void }) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookies: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookies.forEach(({ name, value, options }) =>
            cookieStore.setAll([{ name, value, options }])
          );
        } catch {
          // Ignorer en middleware
        }
      },
    },
  });
}
