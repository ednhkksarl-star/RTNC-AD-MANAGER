"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { AppRole, Channel, Profile, AdSlot, Booking } from "@/types/supabase";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function getSupabase() {
  if (!url || !anonKey) {
    console.error("[Supabase] Variables manquantes: NEXT_PUBLIC_SUPABASE_URL et/ou NEXT_PUBLIC_SUPABASE_ANON_KEY. Vérifiez la config Vercel.");
    throw new Error("Configuration Supabase manquante");
  }
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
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
          // ignore in Server Component
        }
      },
    },
  });
}

export async function getChannels(activeOnly = true, channelId?: string | null): Promise<Channel[]> {
  try {
    const supabase = await getSupabase();
    let q = supabase.from("channels").select("*").order("name");
    if (activeOnly) q = q.eq("is_active", true);
    if (channelId) q = q.eq("id", channelId);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  } catch (e) {
    console.error("[getChannels]", e);
    return [];
  }
}

export async function getChannelById(id: string): Promise<Channel | null> {
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  } catch (e) {
    console.error("[getChannelById]", e);
    return null;
  }
}

export async function createChannel(payload: {
  name: string;
  type: "TV" | "Radio";
  location?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  base_price_30s?: number | null;
}) {
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id) throw new Error("Seul le super administrateur peut créer une chaîne.");

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("channels")
    .insert({
      name: payload.name,
      type: payload.type,
      location: payload.location ?? null,
      address: payload.address ?? null,
      latitude: payload.latitude ?? null,
      longitude: payload.longitude ?? null,
      base_price_30s: payload.base_price_30s ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateChannel(
  id: string,
  payload: {
    name?: string;
    type?: "TV" | "Radio";
    location?: string | null;
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    is_active?: boolean;
    base_price_30s?: number | null;
  }
) {
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id && admin.channel_id !== id) throw new Error("Vous ne pouvez modifier que votre chaîne.");

  const supabase = await getSupabase();
  const { error } = await supabase.from("channels").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteChannel(id: string) {
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id) throw new Error("Seul le super administrateur peut supprimer une chaîne.");

  const supabase = await getSupabase();
  const { error } = await supabase.from("channels").delete().eq("id", id);
  if (error) throw error;
}

export async function getPrograms(channelId?: string | null) {
  const supabase = await getSupabase();
  let q = supabase.from("programs").select("*").order("day_of_week");
  if (channelId) q = q.eq("channel_id", channelId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function createProgram(payload: { channel_id: string; name: string; start_time: string; end_time: string; day_of_week: number }) {
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id && admin.channel_id !== payload.channel_id) throw new Error("Vous ne pouvez créer des programmes que pour votre chaîne.");

  const supabase = await getSupabase();
  const { data, error } = await supabase.from("programs").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateProgram(id: string, payload: { name?: string; start_time?: string; end_time?: string; day_of_week?: number }) {
  const supabase = await getSupabase();
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id) {
    const { data: prog } = await supabase.from("programs").select("channel_id").eq("id", id).single();
    if (prog?.channel_id !== admin.channel_id) throw new Error("Vous ne pouvez modifier que les programmes de votre chaîne.");
  }
  const { error } = await supabase.from("programs").update(payload).eq("id", id);
  if (error) throw error;
}

export async function deleteProgram(id: string) {
  const supabase = await getSupabase();
  const { getCurrentAdminProfile } = await import("@/app/actions/entities");
  const admin = await getCurrentAdminProfile();
  if (admin?.channel_id) {
    const { data: prog } = await supabase.from("programs").select("channel_id").eq("id", id).single();
    if (prog?.channel_id !== admin.channel_id) throw new Error("Vous ne pouvez supprimer que les programmes de votre chaîne.");
  }
  const { error } = await supabase.from("programs").delete().eq("id", id);
  if (error) throw error;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await getSupabase();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
  return data;
}

/** Retourne le profil et le slug du rôle (admin, advertiser, direction_programmes, etc.) */
export async function getProfileWithRoleSlug(
  userId: string
): Promise<{ profile: Profile | null; roleSlug: string | null }> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, role, company_name, created_at, updated_at, role_id, roles(slug)")
    .eq("id", userId)
    .single();
  if (error) {
    console.error("[getProfileWithRoleSlug]", error.message, "userId:", userId);
  }
  if (!data) return { profile: null, roleSlug: null };
  const raw = data as Record<string, unknown>;
  const rolesJoin = raw.roles;
  const rolesSingle =
    rolesJoin == null
      ? null
      : Array.isArray(rolesJoin)
        ? (rolesJoin[0] as { slug?: string } | undefined)
        : (rolesJoin as { slug?: string });
  const profile = { ...raw, roles: rolesSingle } as Profile & {
    roles?: { slug: string } | null;
    role?: AppRole | { slug: string };
  };
  const roleFromJoin =
    profile.roles?.slug ??
    (typeof profile.role === "object" && profile.role && "slug" in profile.role
      ? (profile.role as { slug: string }).slug
      : null);
  const roleFromEnum =
    typeof profile.role === "string" && ["admin", "advertiser", "validator"].includes(profile.role)
      ? profile.role
      : null;
  const roleSlug = roleFromJoin ?? roleFromEnum ?? null;
  const { roles, ...rest } = profile;
  return { profile: rest as Profile, roleSlug };
}

export async function updateProfile(userId: string, payload: { company_name?: string }) {
  const supabase = await getSupabase();
  const { error } = await supabase.from("profiles").update(payload).eq("id", userId);
  if (error) throw error;
}

export type SlotTimeRule = {
  id: string;
  channel_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  status: "available" | "locked" | "locked_emission";
  name: string | null;
};

export async function getAdSlotsForPlanner(
  channelId: string,
  startDate: string,
  endDate: string
): Promise<{ slots: AdSlot[]; bookings: Booking[]; rules: SlotTimeRule[] }> {
  const empty = { slots: [] as AdSlot[], bookings: [] as Booking[], rules: [] as SlotTimeRule[] };
  try {
    const supabase = await getSupabase();

    const { data: slots, error: slotsError } = await supabase
      .from("ad_slots")
      .select("*")
      .eq("channel_id", channelId)
      .gte("start_datetime", startDate)
      .lte("start_datetime", endDate)
      .order("start_datetime");

    if (slotsError) throw slotsError;

    const slotIds = (slots ?? []).map((s) => s.id);
    let bookings: Booking[] = [];
    if (slotIds.length > 0) {
      const { data: b, error: bErr } = await supabase
        .from("bookings")
        .select("*")
        .in("slot_id", slotIds);
      if (!bErr) bookings = b ?? [];
    }

    let rulesData: SlotTimeRule[] = [];
    const { data: rules, error: rulesErr } = await supabase
      .from("slot_time_rules")
      .select("*")
      .eq("channel_id", channelId)
      .order("day_of_week")
      .order("start_time");
    if (!rulesErr) rulesData = (rules ?? []) as SlotTimeRule[];

    return {
      slots: slots ?? [],
      bookings,
      rules: rulesData,
    };
  } catch (e) {
    console.error("[getAdSlotsForPlanner]", e);
    return empty;
  }
}

export async function createSlotTimeRule(payload: {
  channel_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  status: "available" | "locked" | "locked_emission";
  name?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const can = await getCanManageSlotStatus();
    if (!can) return { ok: false, error: "Droits insuffisants" };
    const supabase = await getSupabase();
    const { error } = await supabase.from("slot_time_rules").insert(payload);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    console.error("[createSlotTimeRule]", e);
    return { ok: false, error: String(e) };
  }
}

export async function updateSlotTimeRule(
  id: string,
  payload: Partial<{
    day_of_week: number;
    start_time: string;
    end_time: string;
    status: "available" | "locked" | "locked_emission";
    name: string | null;
  }>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const can = await getCanManageSlotStatus();
    if (!can) return { ok: false, error: "Droits insuffisants" };
    const supabase = await getSupabase();
    const { error } = await supabase.from("slot_time_rules").update(payload).eq("id", id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    console.error("[updateSlotTimeRule]", e);
    return { ok: false, error: String(e) };
  }
}

export async function deleteSlotTimeRule(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const can = await getCanManageSlotStatus();
    if (!can) return { ok: false, error: "Droits insuffisants" };
    const supabase = await getSupabase();
    const { error } = await supabase.from("slot_time_rules").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    console.error("[deleteSlotTimeRule]", e);
    return { ok: false, error: String(e) };
  }
}

/** Retourne true si l'utilisateur connecté peut modifier le statut des créneaux (admin ou direction des programmes). */
export async function getCanManageSlotStatus(): Promise<boolean> {
  try {
    const supabase = await getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role_id")
      .eq("id", user.id)
      .single();
    if (!profile?.role_id) return false;
    const { data: role } = await supabase
      .from("roles")
      .select("slug")
      .eq("id", profile.role_id)
      .single();
    return role?.slug === "admin" || role?.slug === "direction_programmes";
  } catch {
    return false;
  }
}

/** Met à jour le statut d'un créneau (available | locked). Réservé à admin ou direction des programmes. */
export async function updateSlotStatus(
  slotId: string,
  status: "available" | "locked"
): Promise<{ ok: boolean; error?: string }> {
  try {
    const can = await getCanManageSlotStatus();
    if (!can) return { ok: false, error: "Droits insuffisants" };
    const supabase = await getSupabase();
    const { error } = await supabase
      .from("ad_slots")
      .update({ status })
      .eq("id", slotId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    console.error("[updateSlotStatus]", e);
    return { ok: false, error: String(e) };
  }
}

const DEFAULT_BASE_PRICE_30S = 100;

export async function generateSlotsForChannel(
  channelId: string,
  fromDate: string,
  days: number
): Promise<{ generated: number }> {
  const supabase = await getSupabase();
  const { data: channel } = await supabase.from("channels").select("base_price_30s").eq("id", channelId).single();
  const basePrice = channel?.base_price_30s != null ? Number(channel.base_price_30s) : DEFAULT_BASE_PRICE_30S;

  const HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  const toInsert: { channel_id: string; start_datetime: string; duration_sec: number; base_price: number }[] = [];

  const endDate = new Date(fromDate);
  endDate.setDate(endDate.getDate() + days);
  const endDateStr = endDate.toISOString().slice(0, 10) + "T23:59:59.000Z";

  for (let d = 0; d < days; d++) {
    const date = new Date(fromDate);
    date.setDate(date.getDate() + d);
    const dateStr = date.toISOString().slice(0, 10);
    for (const hour of HOURS) {
      toInsert.push({
        channel_id: channelId,
        start_datetime: `${dateStr}T${String(hour).padStart(2, "0")}:00:00.000Z`,
        duration_sec: 30,
        base_price: basePrice,
      });
    }
  }

  const { data: existing } = await supabase
    .from("ad_slots")
    .select("start_datetime")
    .eq("channel_id", channelId)
    .gte("start_datetime", fromDate)
    .lte("start_datetime", endDateStr);

  const existingSet = new Set((existing ?? []).map((s) => s.start_datetime));
  const toInsertFiltered = toInsert.filter((row) => !existingSet.has(row.start_datetime));

  if (toInsertFiltered.length === 0) return { generated: 0 };

  const { error } = await supabase.from("ad_slots").insert(toInsertFiltered);
  if (error) throw error;
  return { generated: toInsertFiltered.length };
}

export async function createBooking(params: {
  userId: string;
  slotId: string;
  durationSec: number;
  mediaUrl: string | null;
  basePrice: number;
  hourCoefficient: number;
}) {
  const supabase = await getSupabase();

  const { error: updateSlot } = await supabase
    .from("ad_slots")
    .update({ status: "booked" })
    .eq("id", params.slotId);

  if (updateSlot) throw updateSlot;

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id: params.userId,
      slot_id: params.slotId,
      media_url: params.mediaUrl,
      status: "pending_validation",
      payment_status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMyBookings(userId: string, channelId?: string | null) {
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        ad_slots (
          id,
          start_datetime,
          duration_sec,
          base_price,
          channel_id,
          channels ( name )
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    let list = data ?? [];
    if (channelId) {
      list = list.filter((b: { ad_slots: { channel_id?: string } | null }) => b.ad_slots?.channel_id === channelId);
    }
    return list;
  } catch (e) {
    console.error("[getMyBookings]", e);
    return [];
  }
}

export async function getPendingBookings() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      ad_slots (
        id,
        start_datetime,
        duration_sec,
        base_price,
        channel_id,
        channels ( name )
      )
    `)
    .eq("status", "pending_validation")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function approveBooking(bookingId: string) {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("bookings")
    .update({ status: "approved" })
    .eq("id", bookingId);
  if (error) throw error;
}

export async function rejectBooking(bookingId: string) {
  const supabase = await getSupabase();
  const { data: b } = await supabase.from("bookings").select("slot_id").eq("id", bookingId).single();
  if (b?.slot_id) {
    await supabase.from("ad_slots").update({ status: "available" }).eq("id", b.slot_id);
  }
  const { error } = await supabase.from("bookings").update({ status: "rejected" }).eq("id", bookingId);
  if (error) throw error;
}

export async function getDiffusionsForSuivi(
  userId: string | null,
  channelType?: "TV" | "Radio"
) {
  try {
    const supabase = await getSupabase();
    let q = supabase
      .from("bookings")
      .select(
        `
        id,
        status,
        payment_status,
        created_at,
        user_id,
        ad_slots (
          id,
          start_datetime,
          duration_sec,
          base_price,
          channel_id,
          channels ( name, type, location )
        )
      `
      )
      .in("status", ["pending_validation", "approved"])
      .order("created_at", { ascending: false });

    if (userId) q = q.eq("user_id", userId);

    const { data, error } = await q;
    if (error) throw error;
    let list = data ?? [];
    if (channelType) {
      list = list.filter((b: Record<string, unknown>) => {
        const slots = b.ad_slots as { channels?: { type?: string } } | null | undefined;
        const type = slots?.channels?.type;
        return type === channelType;
      });
    }
    return list;
  } catch (e) {
    console.error("[getDiffusionsForSuivi]", e);
    return [];
  }
}

export async function getDashboardStats(channelId: string | null) {
  const empty = {
    totalSlots: 0,
    availableSlots: 0,
    bookedThisMonth: 0,
    pendingValidation: 0,
  };
  try {
    const supabase = await getSupabase();
    const now = new Date();
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const end30 = new Date(now);
    end30.setDate(end30.getDate() + 30);
    const end30Str = end30.toISOString();

    let slotsQ = supabase
      .from("ad_slots")
      .select("id, status", { count: "exact", head: true })
      .gte("start_datetime", now.toISOString())
      .lte("start_datetime", end30Str);
    if (channelId) slotsQ = slotsQ.eq("channel_id", channelId);
    const { count: totalSlots } = await slotsQ;

    let availQ = supabase
      .from("ad_slots")
      .select("id", { count: "exact", head: true })
      .eq("status", "available")
      .gte("start_datetime", now.toISOString())
      .lte("start_datetime", end30Str);
    if (channelId) availQ = availQ.eq("channel_id", channelId);
    const { count: availableSlots } = await availQ;

    const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
    const { count: bookedThisMonth } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startMonth)
      .lte("created_at", endMonth);

    const { count: pendingValidation } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending_validation");

    return {
      totalSlots: totalSlots ?? 0,
      availableSlots: availableSlots ?? 0,
      bookedThisMonth: bookedThisMonth ?? 0,
      pendingValidation: pendingValidation ?? 0,
    };
  } catch (e) {
    console.error("[getDashboardStats]", e);
    return empty;
  }
}
