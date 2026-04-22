"use client";

import { Card, Form, Input, Select, Button, Table, Space, Modal, App, Tooltip } from "antd";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { useChannel } from "@/hooks/useChannel";
import { getChannels, getPrograms, createProgram, updateProgram, deleteProgram } from "@/app/actions";
import { useAdminContext } from "@/contexts/AdminContext";

type ProgramRow = { id: string; channel_id: string; name: string; day_of_week: number; start_time: string; end_time: string };

export default function AdminProgrammes() {
  const { message, modal } = App.useApp();
  const { refetchChannels } = useChannel();
  const adminContext = useAdminContext();
  const channelId = adminContext?.channelId ?? null;

  const [list, setList] = useState<ProgramRow[]>([]);
  const [channelsList, setChannelsList] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRow, setViewingRow] = useState<ProgramRow | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [ch, pr] = await Promise.all([
        getChannels(false, channelId ?? undefined),
        getPrograms(channelId),
      ]);
      refetchChannels();
      setChannelsList(ch.map((c) => ({ id: c.id, name: c.name })));
      setList(pr as ProgramRow[]);
    } catch {
      message.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [channelId]);

  useEffect(() => {
    if (editingId === "new") {
      form.resetFields();
      if (channelId) form.setFieldsValue({ channel_id: channelId });
    }
  }, [editingId, form, channelId]);

  const confirmDelete = (onOk: () => Promise<void>) => {
    modal.confirm({ title: "Supprimer ce programme ?", okText: "Supprimer", okButtonProps: { danger: true }, onOk });
  };

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Programmes</h1>
      <Card
        title="Grille des programmes"
        extra={<Button type="primary" icon={<Plus size={16} />} onClick={() => setEditingId("new")}>Ajouter</Button>}
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Chaîne", dataIndex: "channel_id", render: (id: string) => channelsList.find((c) => c.id === id)?.name ?? "-" },
            { title: "Nom", dataIndex: "name" },
            { title: "Jour", dataIndex: "day_of_week", render: (d: number) => ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"][d] },
            { title: "Début", dataIndex: "start_time" },
            { title: "Fin", dataIndex: "end_time" },
            {
              title: "Action",
              width: 100,
              fixed: "right",
              render: (_: unknown, r: ProgramRow) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button type="text" size="small" icon={<Pencil size={16} />} onClick={() => { setEditingId(r.id); form.setFieldsValue(r); }} />
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <Button type="text" danger size="small" icon={<Trash2 size={16} />} onClick={() => confirmDelete(async () => { await deleteProgram(r.id); message.success("Supprimé"); load(); })} />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal title={viewingRow?.name ?? "Détails"} open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && (
            <div className="text-sm">
              <p><strong>Chaîne:</strong> {channelsList.find((c) => c.id === viewingRow.channel_id)?.name ?? "-"}</p>
              <p><strong>Jour:</strong> {["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"][viewingRow.day_of_week]}</p>
              <p><strong>Horaire:</strong> {viewingRow.start_time} – {viewingRow.end_time}</p>
            </div>
          )}
        </Modal>
        <Modal title="Programme" open={!!editingId} onCancel={() => setEditingId(null)} footer={null} destroyOnHidden>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId === "new") await createProgram({ ...v, channel_id: v.channel_id });
            else if (editingId) await updateProgram(editingId, v);
            message.success("Enregistré");
            setEditingId(null);
            load();
          }}>
            <Form.Item name="channel_id" label="Chaîne" rules={[{ required: true }]}><Select options={channelsList.map((c) => ({ value: c.id, label: c.name }))} /></Form.Item>
            <Form.Item name="name" label="Nom" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="day_of_week" label="Jour" rules={[{ required: true }]}><Select options={[0, 1, 2, 3, 4, 5, 6].map((d) => ({ value: d, label: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"][d] }))} /></Form.Item>
            <Form.Item name="start_time" label="Heure début" rules={[{ required: true }]}><Input placeholder="09:00:00" /></Form.Item>
            <Form.Item name="end_time" label="Heure fin" rules={[{ required: true }]}><Input placeholder="10:00:00" /></Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Enregistrer</Button></Form.Item>
          </Form>
        </Modal>
      </Card>
    </>
  );
}
