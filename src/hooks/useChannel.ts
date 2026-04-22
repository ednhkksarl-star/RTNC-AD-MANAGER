"use client";

import { useChannelContext } from "@/contexts/ChannelContext";

/**
 * Hook pour accéder à la chaîne sélectionnée (Context Switcher global).
 */
export function useChannel() {
  return useChannelContext();
}
