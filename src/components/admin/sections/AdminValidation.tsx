"use client";

import { Card, Table, Button, Space, Modal, App, Skeleton, Empty } from "antd";
import { Play } from "lucide-react";
import { useState, useEffect } from "react";
import { getPendingBookings, approveBooking, rejectBooking } from "@/app/actions";

type BookingRow = {
  id: string;
  status: string;
  media_url: string | null;
  ad_slots: { id: string; start_datetime: string; channels: { name: string } | null } | null;
};

export default function AdminValidation() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getPendingBookings();
      setList(data);
    } catch {
      message.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Validation des réservations</h1>
      <Card title="Réservations en attente de validation" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        {loading ? (
          <Skeleton active />
        ) : list.length === 0 ? (
          <Empty description="Aucune réservation en attente." />
        ) : (
          <Table
            dataSource={list}
            rowKey="id"
            columns={[
              { title: "Créneau", key: "slot", render: (_: unknown, r: BookingRow) => (r.ad_slots ? new Date(r.ad_slots.start_datetime).toLocaleString("fr-FR") : "-") },
              { title: "Chaîne", key: "ch", render: (_: unknown, r: BookingRow) => r.ad_slots?.channels?.name ?? "-" },
              {
                title: "Aperçu",
                key: "preview",
                render: (_: unknown, r: BookingRow) => (
                  <>
                    <Button type="link" size="small" icon={<Play size={14} />} onClick={() => setPlayingId(playingId === r.id ? null : r.id)}>
                      Lire
                    </Button>
                    {playingId === r.id && r.media_url && (
                      <div className="mt-2 rounded bg-black p-2">
                        <video src={r.media_url} controls width={320} height={180} />
                      </div>
                    )}
                  </>
                ),
              },
              {
                title: "Action",
                render: (_: unknown, r: BookingRow) => (
                  <Space>
                    <Button type="primary" size="small" onClick={() => modal.confirm({ title: "Approuver ?", onOk: async () => { await approveBooking(r.id); message.success("Approuvée"); load(); } })}>
                      Approuver
                    </Button>
                    <Button danger size="small" onClick={() => modal.confirm({ title: "Rejeter ?", okButtonProps: { danger: true }, onOk: async () => { await rejectBooking(r.id); message.success("Rejetée"); load(); } })}>
                      Rejeter
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
        )}
      </Card>
    </>
  );
}
