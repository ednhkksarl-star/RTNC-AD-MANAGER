"use client";

import { ReactNode } from "react";

const borderColors = {
  blue: "border-l-[#0056b3]",
  emerald: "border-l-emerald-500",
  orange: "border-l-orange-500",
  red: "border-l-red-500",
  violet: "border-l-[#e63946]",
};

export default function DashboardCard({
  children,
  borderColor = "blue",
  className = "",
}: {
  children: ReactNode;
  borderColor?: keyof typeof borderColors;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-emerald-200/80 border-l-4 bg-[#f0fdf4] p-6 shadow-sm transition-shadow hover:shadow-md ${borderColors[borderColor]} ${className}`}
      style={{ backgroundColor: "#f0fdf4" }}
    >
      {children}
    </div>
  );
}
