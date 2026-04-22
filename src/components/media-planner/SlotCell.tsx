"use client";

import { useMemo } from "react";
import type { SlotStatus } from "@/types/supabase";

const statusConfig: Record<
  SlotStatus | "locked_emission" | "pending_validation",
  { bg: string; border: string; label: string }
> = {
  available: { bg: "bg-emerald-600/40", border: "border-emerald-500/50", label: "Libre" },
  booked: { bg: "bg-red-600/40", border: "border-red-500/50", label: "Vendu" },
  locked: { bg: "bg-gray-600/40", border: "border-gray-500/50", label: "Non dispo." },
  locked_emission: { bg: "bg-gray-700/50", border: "border-gray-600/50", label: "Émission État" },
  pending_validation: { bg: "bg-violet-600/40", border: "border-violet-500/50", label: "En attente" },
};

type SlotCellProps = {
  status: SlotStatus | "locked_emission" | "pending_validation";
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
};

export default function SlotCell({ status, label, onClick, disabled }: SlotCellProps) {
  const config = useMemo(() => statusConfig[status] ?? statusConfig.locked, [status]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) onClick?.();
      }}
      className={`
        min-h-[32px] cursor-pointer rounded border text-center text-xs text-white/90 transition
        ${config.bg} ${config.border} border
        ${disabled ? "cursor-not-allowed opacity-70" : "hover:opacity-90"}
      `}
    >
      {label ?? config.label}
    </div>
  );
}
