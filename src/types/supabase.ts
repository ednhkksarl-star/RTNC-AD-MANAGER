/**
 * Types pour le schéma Supabase - RTNC Ad Manager
 * Alignés avec supabase/migrations/001_initial_schema.sql
 */

export type AppRole = "admin" | "advertiser" | "validator";
export type ChannelType = "TV" | "Radio";
export type SlotStatus = "available" | "booked" | "locked";
export type BookingStatus = "pending_validation" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          role: AppRole;
          company_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          role?: AppRole;
          company_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          role?: AppRole;
          company_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      channels: {
        Row: {
          id: string;
          name: string;
          type: ChannelType;
          location: string | null;
          address: string | null;
          latitude: number | null;
          longitude: number | null;
          is_active: boolean;
          base_price_30s: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type?: ChannelType;
          location?: string | null;
          address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
          base_price_30s?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          type?: ChannelType;
          location?: string | null;
          address?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
          base_price_30s?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      programs: {
        Row: {
          id: string;
          channel_id: string;
          name: string;
          start_time: string;
          end_time: string;
          day_of_week: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          channel_id: string;
          name: string;
          start_time: string;
          end_time: string;
          day_of_week: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          channel_id?: string;
          name?: string;
          start_time?: string;
          end_time?: string;
          day_of_week?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      ad_slots: {
        Row: {
          id: string;
          channel_id: string;
          start_datetime: string;
          duration_sec: number;
          base_price: number;
          status: SlotStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          channel_id: string;
          start_datetime: string;
          duration_sec: number;
          base_price?: number;
          status?: SlotStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          channel_id?: string;
          start_datetime?: string;
          duration_sec?: number;
          base_price?: number;
          status?: SlotStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          slot_id: string;
          media_url: string | null;
          status: BookingStatus;
          payment_status: PaymentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          slot_id: string;
          media_url?: string | null;
          status?: BookingStatus;
          payment_status?: PaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          slot_id?: string;
          media_url?: string | null;
          status?: BookingStatus;
          payment_status?: PaymentStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
      channel_type: ChannelType;
      slot_status: SlotStatus;
      booking_status: BookingStatus;
      payment_status: PaymentStatus;
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Channel = Database["public"]["Tables"]["channels"]["Row"];
export type Program = Database["public"]["Tables"]["programs"]["Row"];
export type AdSlot = Database["public"]["Tables"]["ad_slots"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];

// Entités dynamiques (migration 003)
export interface Role {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  permissions: Record<string, boolean>;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface Direction {
  id: string;
  name: string;
  code: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  direction_id: string;
  name: string;
  code: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  direction_id: string | null;
  department_id: string | null;
  name: string;
  code: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileWithRelations extends Profile {
  role_id?: string | null;
  direction_id?: string | null;
  department_id?: string | null;
  service_id?: string | null;
  roles?: Role | null;
  directions?: Direction | null;
  departments?: Department | null;
  services?: Service | null;
}
