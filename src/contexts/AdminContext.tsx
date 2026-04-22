"use client";

import { createContext, useContext } from "react";

export type AdminContextValue = {
  /** true si admin rattaché à une chaîne (ne peut gérer que sa chaîne) */
  isChannelAdmin: boolean;
  /** id de la chaîne pour un admin chaîne, null pour super admin */
  channelId: string | null;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdminContext(): AdminContextValue | null {
  return useContext(AdminContext);
}

export const AdminContextProvider = AdminContext.Provider;
