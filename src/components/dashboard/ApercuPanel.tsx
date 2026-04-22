"use client";

import { useChannel } from "@/hooks/useChannel";
import { Calendar } from "lucide-react";
import { useEffect, useState } from "react";

export default function ApercuPanel() {
  const { channelId, channels } = useChannel();
  const channel = channels.find((c) => c.id === channelId);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = now.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="rounded-xl border border-emerald-200/80 bg-[#f0fdf4] shadow-sm" style={{ backgroundColor: "#f0fdf4" }}>
      <div className="border-b border-gray-100 px-5 py-4">
        <h3 className="text-base font-semibold text-gray-900">Aperçu</h3>
        <p className="mt-0.5 text-xs text-gray-500">Résumé du jour</p>
      </div>
      <div className="p-4">
        <div
          className="overflow-hidden rounded-lg bg-gradient-to-br from-[#1e3a8a]/8 via-[#3b82f6]/10 to-[#0f172a]/15 p-5"
          style={{ minHeight: 180 }}
        >
          <div className="flex items-center justify-between text-gray-900">
            <span className="text-2xl font-light tabular-nums">{timeStr}</span>
            <Calendar size={20} className="text-gray-600" />
          </div>
          <p className="mt-1 capitalize text-gray-700">{dateStr}</p>
          <div className="mt-4 rounded-lg bg-white/80 px-3 py-2 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Chaîne sélectionnée
            </p>
            <p className="mt-0.5 font-medium text-gray-900">
              {channel ? channel.name : "— Aucune —"}
            </p>
            {channel && (
              <p className="mt-1 text-xs text-gray-600">
                {channel.location ?? "RTNC"}
              </p>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-600">
          Sélectionnez une chaîne dans le header pour afficher les statistiques et le plan média.
        </p>
      </div>
    </div>
  );
}
