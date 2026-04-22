"use client";

import { Card, Table, Tag, Tabs, Skeleton, Empty } from "antd";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getDiffusionsForSuivi } from "@/app/actions";

type DiffusionRow = {
  id: string;
  status: string;
  payment_status: string;
  user_id?: string;
  ad_slots?: {
    start_datetime: string;
    base_price: number;
    duration_sec: number;
    channels?: { name: string; type: string; location?: string } | null;
  } | null;
};

export default function SuiviPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DiffusionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"TV" | "Radio" | "all">("all");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    getDiffusionsForSuivi(user.id, activeTab === "all" ? undefined : activeTab)
      .then(setData as (v: unknown) => void)
      .finally(() => setLoading(false));
  }, [user?.id, activeTab]);

  const columns = [
    {
      title: "ANNONCEUR / CAMPAGNE",
      key: "annonceur",
      render: (_: unknown, r: DiffusionRow) =>
        r.user_id ? `Utilisateur ${r.user_id.slice(0, 8)}...` : "-",
    },
    {
      title: "ÉLÉMENT / MÉDIA",
      key: "media",
      render: (_: unknown, r: DiffusionRow) =>
        r.ad_slots?.channels?.name ?? "-",
    },
    {
      title: "LOCALISATION / PLATEFORME",
      key: "localisation",
      render: (_: unknown, r: DiffusionRow) =>
        r.ad_slots?.channels?.location ?? "-",
    },
    {
      title: "PÉRIODE",
      key: "periode",
      render: (_: unknown, r: DiffusionRow) =>
        r.ad_slots
          ? new Date(r.ad_slots.start_datetime).toLocaleString("fr-FR")
          : "-",
    },
    {
      title: "BUDGET",
      key: "budget",
      render: (_: unknown, r: DiffusionRow) =>
        r.ad_slots ? `${r.ad_slots.base_price} $` : "-",
    },
    {
      title: "STATUT",
      dataIndex: "status",
      render: (s: string) => (
        <Tag
          color={
            s === "approved"
              ? "green"
              : s === "pending_validation"
                ? "#e63946"
                : "red"
          }
        >
          {s === "pending_validation"
            ? "En attente"
            : s === "approved"
              ? "Approuvé"
              : "Rejeté"}
        </Tag>
      ),
    },
  ];

  if (!user) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Suivi médias</h1>
        <p className="-mt-4 mb-6 text-sm text-gray-600">Liste des diffusions en cours</p>
        <Empty description="Connectez-vous pour voir le suivi." />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Suivi médias</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Liste des diffusions en cours</p>
      <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <Tabs
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as "TV" | "Radio" | "all")}
          items={[
            { key: "all", label: "Tous" },
            { key: "TV", label: "TV" },
            { key: "Radio", label: "Radio" },
          ]}
          className="mb-4"
        />
        <h3 className="mb-4 font-semibold text-gray-900">
          Liste des diffusions en cours
        </h3>
        {loading ? (
          <Skeleton active />
        ) : data.length === 0 ? (
          <Empty
            description={<span className="text-gray-600">Aucune diffusion en cours.</span>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <Table
            dataSource={data}
            rowKey="id"
            columns={columns}
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>
    </div>
  );
}
