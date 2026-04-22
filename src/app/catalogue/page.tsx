"use client";

import { Card, Skeleton, Empty, Tabs, Input } from "antd";
import { useEffect, useState, useMemo } from "react";
import { Tv, Radio, Search, MapPin } from "lucide-react";
import Link from "next/link";
import { getChannels } from "@/app/actions";
import type { Channel } from "@/types/supabase";

export default function CataloguePage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"TV" | "Radio" | "all">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getChannels(false)
      .then(setChannels)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = channels;
    if (activeTab !== "all") {
      list = list.filter((c) => c.type === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.location?.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }, [channels, activeTab, search]);

  if (loading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">
          Catalogue des chaînes
        </h1>
        <p className="-mt-4 mb-6 text-sm text-gray-600">Recherchez et réservez des créneaux sur les chaînes RTNC</p>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Catalogue des chaînes</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Recherchez et réservez des créneaux sur les chaînes RTNC</p>
      <Card className="mb-6 border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <Input
            placeholder="Rechercher par nom ou localisation..."
            prefix={<Search size={16} className="text-gray-400" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
            allowClear
          />
          <Tabs
            activeKey={activeTab}
            onChange={(k) => setActiveTab(k as "TV" | "Radio" | "all")}
            items={[
              { key: "all", label: "Toutes" },
              { key: "TV", label: "TV" },
              { key: "Radio", label: "Radio" },
            ]}
          />
        </div>

        {filtered.length === 0 ? (
          <Empty
            description="Aucune chaîne trouvée."
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ch) => (
              <Link key={ch.id} href={`/catalogue/${ch.id}`}>
                <Card
                  hoverable
                  className="h-full border-emerald-200/80 transition-all hover:border-[#e63946]/50 [&_.ant-card-body]:bg-[#f0fdf4]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#e63946]/20"
                      style={{ color: "#e63946" }}
                    >
                      {ch.type === "TV" ? (
                        <Tv size={24} />
                      ) : (
                        <Radio size={24} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">{ch.name}</h3>
                      {ch.location && (
                        <p className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin size={14} />
                          {ch.location}
                        </p>
                      )}
                      <span
                        className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-medium ${
                          ch.type === "TV"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {ch.type}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
