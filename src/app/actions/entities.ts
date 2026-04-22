"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Role, Direction, Department, Service } from "@/types/supabase";

async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // ignore
          }
        },
      },
    }
  );
}

// ——— ROLES ———
export async function getRoles(): Promise<Role[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.from("roles").select("*").order("name");
  if (error) throw error;
  return (data ?? []).map((r) => ({ ...r, permissions: (r.permissions as Record<string, boolean>) ?? {} }));
}

export async function createRole(payload: { name: string; slug: string; description?: string; permissions?: Record<string, boolean>; is_system?: boolean }) {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("roles")
    .insert({
      name: payload.name,
      slug: payload.slug.toLowerCase().replace(/\s+/g, "_"),
      description: payload.description ?? null,
      permissions: payload.permissions ?? {},
      is_system: payload.is_system ?? false,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateRole(id: string, payload: { name?: string; slug?: string; description?: string; permissions?: Record<string, boolean> }) {
  const supabase = await getSupabase();
  const update: Record<string, unknown> = {};
  if (payload.name != null) update.name = payload.name;
  if (payload.slug != null) update.slug = payload.slug.toLowerCase().replace(/\s+/g, "_");
  if (payload.description != null) update.description = payload.description;
  if (payload.permissions != null) update.permissions = payload.permissions;
  const { error } = await supabase.from("roles").update(update).eq("id", id);
  if (error) throw error;
}

export async function deleteRole(id: string) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("roles").delete().eq("id", id).eq("is_system", false);
  if (error) throw error;
}

// ——— DIRECTIONS ———
export async function getDirections(): Promise<Direction[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.from("directions").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function createDirection(payload: { name: string; code?: string; description?: string }) {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("directions")
    .insert({ name: payload.name, code: payload.code ?? null, description: payload.description ?? null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDirection(id: string, payload: { name?: string; code?: string; description?: string; is_active?: boolean }) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("directions").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteDirection(id: string) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("directions").delete().eq("id", id);
  if (error) throw error;
}

// ——— DÉPARTEMENTS ———
export async function getDepartments(directionId?: string | null): Promise<Department[]> {
  const supabase = await getSupabase();
  let q = supabase.from("departments").select("*").order("name");
  if (directionId) q = q.eq("direction_id", directionId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function createDepartment(payload: { direction_id: string; name: string; code?: string; description?: string }) {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .insert({
      direction_id: payload.direction_id,
      name: payload.name,
      code: payload.code ?? null,
      description: payload.description ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDepartment(id: string, payload: { name?: string; code?: string; description?: string; is_active?: boolean }) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("departments").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteDepartment(id: string) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("departments").delete().eq("id", id);
  if (error) throw error;
}

// ——— SERVICES ———
export async function getServices(directionId?: string | null, departmentId?: string | null): Promise<Service[]> {
  const supabase = await getSupabase();
  let q = supabase.from("services").select("*").order("name");
  if (directionId) q = q.eq("direction_id", directionId);
  if (departmentId) q = q.eq("department_id", departmentId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function createService(payload: { direction_id?: string; department_id?: string; name: string; code?: string; description?: string }) {
  const supabase = await getSupabase();
  if (!payload.direction_id && !payload.department_id) throw new Error("direction_id ou department_id requis");
  const { data, error } = await supabase
    .from("services")
    .insert({
      direction_id: payload.direction_id ?? null,
      department_id: payload.department_id ?? null,
      name: payload.name,
      code: payload.code ?? null,
      description: payload.description ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateService(id: string, payload: { name?: string; code?: string; description?: string; is_active?: boolean }) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("services").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteService(id: string) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw error;
}

// ——— UTILISATEURS (admin) ———
/** Retourne le profil admin courant : channel_id null = super admin, sinon admin chaîne */
export async function getCurrentAdminProfile(): Promise<{ channel_id: string | null; role: string } | null> {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("role, channel_id")
    .eq("id", user.id)
    .single();
  if (!data || data.role !== "admin") return null;
  return { channel_id: (data.channel_id as string) ?? null, role: data.role };
}

export async function getAllProfiles(channelId?: string | null) {
  const supabase = await getSupabase();
  let q = supabase
    .from("profiles")
    .select(`
      id,
      email,
      role,
      company_name,
      role_id,
      channel_id,
      direction_id,
      department_id,
      service_id,
      roles ( id, name, slug ),
      channels ( id, name, type ),
      directions ( id, name ),
      departments ( id, name ),
      services ( id, name )
    `)
    .order("email");
  if (channelId) q = q.eq("channel_id", channelId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function updateProfileAdmin(
  userId: string,
  payload: { role_id?: string | null; channel_id?: string | null; direction_id?: string | null; department_id?: string | null; service_id?: string | null; company_name?: string }
) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("profiles").update(payload).eq("id", userId);
  if (error) throw error;
}

/**
 * Crée un utilisateur (uniquement par admin).
 * Super admin (channel_id null) : choisit la chaîne. Admin chaîne : crée uniquement pour sa chaîne.
 */
export async function createUserAdmin(payload: {
  email: string;
  password: string;
  role_id: string;
  channel_id: string;
  direction_id?: string | null;
  department_id?: string | null;
  service_id?: string | null;
  company_name?: string | null;
}) {
  const supabase = await getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, channel_id")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") throw new Error("Réservé aux administrateurs");

  const adminChannelId = (profile.channel_id as string) ?? null;
  const targetChannelId = payload.channel_id;

  if (adminChannelId) {
    if (targetChannelId !== adminChannelId) throw new Error("Vous ne pouvez créer des utilisateurs que pour votre chaîne.");
  }

  const { data: roleRow } = await supabase.from("roles").select("slug").eq("id", payload.role_id).single();
  if (roleRow?.slug === "advertiser") throw new Error("Les Annonceurs s'inscrivent via la page Inscription");

  const admin = createAdminClient();
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: payload.email,
    password: payload.password,
    email_confirm: true,
  });
  if (authError) throw authError;
  if (!authData.user) throw new Error("Création utilisateur échouée");

  const { error: updateError } = await admin
    .from("profiles")
    .update({
      role_id: payload.role_id,
      channel_id: targetChannelId,
      direction_id: payload.direction_id ?? null,
      department_id: payload.department_id ?? null,
      service_id: payload.service_id ?? null,
      company_name: payload.company_name ?? null,
    })
    .eq("id", authData.user.id);
  if (updateError) throw updateError;

  return { id: authData.user.id, email: authData.user.email };
}

/**
 * Met à jour le profil (company_name, sectors, role_id) après inscription annonceur.
 * Appelé côté client juste après signUp : l'utilisateur n'a pas encore de session
 * (ex. si confirmation email activée), donc l'upsert direct renverrait 401.
 * On utilise le client admin pour contourner la RLS.
 * On fixe aussi role_id = rôle Annonceur pour que l'utilisateur apparaisse dans l'onglet Annonceurs.
 */
export async function updateProfileAfterSignup(
  userId: string,
  payload: { company_name?: string | null; sectors?: string[] | null }
) {
  const admin = createAdminClient();
  const { data: roleRow } = await admin.from("roles").select("id").eq("slug", "advertiser").single();
  const updatePayload: { company_name?: string | null; sectors?: string[] | null; role_id?: string | null } = {
    company_name: payload.company_name ?? null,
    sectors: payload.sectors && payload.sectors.length > 0 ? payload.sectors : null,
  };
  if (roleRow?.id) updatePayload.role_id = roleRow.id;
  const { error } = await admin.from("profiles").update(updatePayload).eq("id", userId);
  if (error) throw error;
}
