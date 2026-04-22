"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getProfileWithRoleSlug } from "@/app/actions";

export type RoleSlug =
  | "admin"
  | "advertiser"
  | "validator"
  | "direction_commerciale"
  | "direction_censure"
  | "direction_programmes"
  | "direction_finance"
  | null;

export function useRole() {
  const { user } = useAuth();
  const [roleSlug, setRoleSlug] = useState<RoleSlug>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRoleSlug(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    getProfileWithRoleSlug(user.id).then(({ roleSlug: slug }) => {
      setRoleSlug((slug as RoleSlug) ?? null);
      setLoading(false);
    });
  }, [user?.id]);

  return {
    roleSlug,
    loading,
    isAdmin: roleSlug === "admin",
    isValidator: roleSlug === "validator",
    isAnnonceur: roleSlug === "advertiser",
    isDirectionProgrammes: roleSlug === "direction_programmes",
    isDirectionCommerciale: roleSlug === "direction_commerciale",
    isDirectionCensure: roleSlug === "direction_censure",
    isDirectionFinance: roleSlug === "direction_finance",
  };
}
