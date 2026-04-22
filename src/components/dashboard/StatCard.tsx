"use client";

import { ReactNode } from "react";
import DashboardCard from "./DashboardCard";

type BorderColor = "blue" | "emerald" | "orange" | "red" | "violet";

export default function StatCard({
  title,
  value,
  prefix,
  suffix,
  borderColor = "blue",
  subtitle,
}: {
  title: string;
  value: string | number;
  prefix?: ReactNode;
  suffix?: string;
  borderColor?: BorderColor;
  subtitle?: string;
}) {
  return (
    <DashboardCard borderColor={borderColor}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-gray-900">{value}{suffix}</p>
          {subtitle && (
            <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
        {prefix && (
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-[#0056b3]">
            {prefix}
          </span>
        )}
      </div>
    </DashboardCard>
  );
}
