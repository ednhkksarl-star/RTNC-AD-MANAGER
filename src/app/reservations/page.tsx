"use client";

import { Card, Table, Tag, Skeleton, Empty, Modal } from "antd";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useChannel } from "@/hooks/useChannel";
import { getMyBookings } from "@/app/actions";

type BookingRow = {
  id: string;
  status: string;
  payment_status: string;
  media_url: string | null;
  created_at: string;
  ad_slots: {
    id: string;
    start_datetime: string;
    duration_sec: number;
    base_price: number;
    channel_id: string;
    channels: { name: string } | null;
  } | null;
};

export default function ReservationsPage() {
  const { user } = useAuth();
  const { channelId } = useChannel();
  const [list, setList] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    getMyBookings(user.id, channelId ?? undefined)
      .then(setList)
      .finally(() => setLoading(false));
  }, [user?.id, channelId]);

  const detail = list.find((b) => b.id === detailId);
  const channelName = detail?.ad_slots?.channels?.name ?? "-";

  if (!user) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Mes réservations</h1>
        <p className="-mt-4 mb-6 text-sm text-gray-600">Historique de vos réservations</p>
        <Empty description="Connectez-vous pour voir vos réservations." />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Mes réservations</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Historique de vos réservations</p>
      <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        {loading ? (
          <Skeleton active />
        ) : list.length === 0 ? (
          <Empty
            description={<span className="text-gray-600">Aucune réservation. Réservez un créneau depuis le Plan Média.</span>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <Table
            dataSource={list}
            rowKey="id"
            columns={[
              {
                title: "Créneau",
                key: "slot",
                render: (_, row: BookingRow) =>
                  row.ad_slots
                    ? new Date(row.ad_slots.start_datetime).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "-",
              },
              {
                title: "Chaîne",
                key: "channel",
                render: (_, row: BookingRow) => row.ad_slots?.channels?.name ?? "-",
              },
              {
                title: "Statut",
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
              {
                title: "Paiement",
                dataIndex: "payment_status",
                render: (p: string) => (
                  <Tag color={p === "paid" ? "green" : "default"}>
                    {p === "paid" ? "Payé" : "En attente"}
                  </Tag>
                ),
              },
              {
                title: "",
                key: "action",
                render: (_, row: BookingRow) => (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setDetailId(row.id);
                    }}
                    className="text-[#0056b3]"
                  >
                    Détail
                  </a>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        title="Détail de la réservation"
        open={!!detailId}
        onCancel={() => setDetailId(null)}
        footer={null}
      >
        {detail && (
          <div className="space-y-2 text-white/88">
            <p>
              <strong>Créneau :</strong>{" "}
              {detail.ad_slots
                ? new Date(detail.ad_slots.start_datetime).toLocaleString("fr-FR")
                : "-"}
            </p>
            <p>
              <strong>Chaîne :</strong> {channelName}
            </p>
            <p>
              <strong>Statut :</strong>{" "}
              {detail.status === "pending_validation"
                ? "En attente de validation"
                : detail.status === "approved"
                  ? "Approuvé"
                  : "Rejeté"}
            </p>
            <p>
              <strong>Paiement :</strong>{" "}
              {detail.payment_status === "paid" ? "Payé" : "En attente (simulation)"}
            </p>
            {detail.media_url && (
              <p>
                <strong>Média :</strong>{" "}
                <a
                  href={detail.media_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0056b3]"
                >
                  Voir le fichier
                </a>
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
