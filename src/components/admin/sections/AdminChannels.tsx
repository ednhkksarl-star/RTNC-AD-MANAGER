"use client";

import { Card, Form, Input, Select, Button, Table, Space, Modal, App, Tooltip, InputNumber } from "antd";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { useChannel } from "@/hooks/useChannel";
import { getChannels, createChannel, updateChannel, deleteChannel } from "@/app/actions";
import { useAdminContext } from "@/contexts/AdminContext";
import type { Channel } from "@/types/supabase";

const PRICE_UNIT_30S = "per_30s";
const PRICE_UNIT_PER_SEC = "per_second";

export default function AdminChannels() {
  const { message, modal } = App.useApp();
  const { refetchChannels } = useChannel();
  const adminContext = useAdminContext();
  const channelId = adminContext?.channelId ?? undefined;
  const isChannelAdmin = adminContext?.isChannelAdmin ?? false;

  const [list, setList] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<Channel | null>(null);
  const [viewingRow, setViewingRow] = useState<Channel | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const data = await getChannels(false, channelId);
      refetchChannels();
      setList(data);
    } catch {
      message.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [channelId]);

  useEffect(() => {
    if (editingId && editingRow && editingId !== "new") {
      form.setFieldsValue({
        ...editingRow,
        price_unit: PRICE_UNIT_30S,
        price_value: editingRow.base_price_30s ?? undefined,
      });
    } else if (editingId === "new") {
      form.resetFields();
    }
  }, [editingId, editingRow, form]);

  const confirmDelete = (title: string, onOk: () => Promise<void>) => {
    modal.confirm({ title: `Supprimer "${title}" ?`, okText: "Supprimer", okButtonProps: { danger: true }, onOk });
  };

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Chaînes</h1>
      <Card
        title="Chaînes TV et Radio"
        extra={!isChannelAdmin ? <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditingRow(null); setEditingId("new"); }}>Ajouter</Button> : null}
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Nom", dataIndex: "name" },
            { title: "Type", dataIndex: "type" },
            { title: "Localisation", dataIndex: "location" },
            { title: "Adresse", dataIndex: "address", ellipsis: true },
            {
              title: "Action",
              width: 120,
              fixed: "right",
              render: (_, r: Channel) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button type="text" size="small" icon={<Pencil size={16} />} onClick={() => { setEditingRow(r); setEditingId(r.id); }} />
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <Button type="text" danger size="small" icon={<Trash2 size={16} />} onClick={() => confirmDelete(r.name, async () => { await deleteChannel(r.id); message.success("Supprimé"); load(); })} />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal title={viewingRow?.name ?? "Détails"} open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && (
            <div className="space-y-1 text-sm">
              <p><strong>Type:</strong> {viewingRow.type}</p>
              <p><strong>Localisation:</strong> {viewingRow.location ?? "-"}</p>
              <p><strong>Adresse:</strong> {viewingRow.address ?? "-"}</p>
              <p><strong>Prix de base créneau (30 s):</strong> {viewingRow.base_price_30s != null ? `${viewingRow.base_price_30s} $` : "Défaut (100 $)"}</p>
            </div>
          )}
        </Modal>
        <Modal title={editingId === "new" ? "Nouvelle chaîne" : "Modifier"} open={!!editingId} onCancel={() => { setEditingId(null); setEditingRow(null); }} footer={null} destroyOnHidden>
          <Form key={editingId ?? "form"} form={form} layout="vertical" onFinish={async (v) => {
            const num = v.price_value != null && v.price_value !== "" ? Number(v.price_value) : null;
            const base_price_30s =
              num == null || Number.isNaN(num)
                ? null
                : v.price_unit === PRICE_UNIT_PER_SEC
                  ? num * 30
                  : num;
            const payload = {
              name: v.name,
              type: v.type,
              location: v.location || null,
              address: v.address || null,
              latitude: v.latitude != null && v.latitude !== "" ? parseFloat(v.latitude) : null,
              longitude: v.longitude != null && v.longitude !== "" ? parseFloat(v.longitude) : null,
              base_price_30s: base_price_30s ?? null,
            };
            if (editingId === "new") await createChannel(payload); else if (editingId) await updateChannel(editingId, payload);
            message.success("Enregistré"); setEditingId(null); load();
          }}>
            <Form.Item name="name" label="Nom" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="type" label="Type"><Select options={[{ value: "TV", label: "TV" }, { value: "Radio", label: "Radio" }]} /></Form.Item>
            <Form.Item name="location" label="Localisation"><Input /></Form.Item>
            <Form.Item name="address" label="Adresse physique"><Input placeholder="Rue, ville, pays" /></Form.Item>
            <Form.Item name="latitude" label="Latitude"><Input type="number" step="any" placeholder="-4.3217" /></Form.Item>
            <Form.Item name="longitude" label="Longitude"><Input type="number" step="any" placeholder="15.3125" /></Form.Item>
            <Form.Item label="Tarification créneaux" help="Si vide, l'app utilise 100 $ pour 30 s par défaut.">
              <Space.Compact className="w-full">
                <Form.Item name="price_unit" noStyle initialValue={PRICE_UNIT_30S}>
                  <Select
                    style={{ width: 160 }}
                    options={[
                      { value: PRICE_UNIT_30S, label: "Prix pour 30 s ($)" },
                      { value: PRICE_UNIT_PER_SEC, label: "Prix à la seconde ($)" },
                    ]}
                  />
                </Form.Item>
                <Form.Item name="price_value" noStyle>
                  <InputNumber min={0} step={0.01} placeholder="optionnel" className="w-full" />
                </Form.Item>
              </Space.Compact>
            </Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Enregistrer</Button></Form.Item>
          </Form>
        </Modal>
      </Card>
    </>
  );
}
