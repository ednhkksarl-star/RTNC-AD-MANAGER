"use client";

import { Card, Form, Input, Select, Button, Table, Space, Modal, App, Tooltip } from "antd";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { getDirections, getDepartments, createDepartment, updateDepartment, deleteDepartment } from "@/app/actions/entities";
import type { Department } from "@/types/supabase";

export default function AdminDepartements() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Department[]>([]);
  const [directionsList, setDirectionsList] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRow, setViewingRow] = useState<Department | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [di, de] = await Promise.all([getDirections(), getDepartments(null)]);
      setDirectionsList(di.map((d) => ({ id: d.id, name: d.name })));
      setList(de);
    } catch {
      message.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (editingId === "new") form.resetFields();
  }, [editingId, form]);

  const confirmDelete = (title: string, onOk: () => Promise<void>) => {
    modal.confirm({ title: `Supprimer "${title}" ?`, okText: "Supprimer", okButtonProps: { danger: true }, onOk });
  };

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Départements</h1>
      <Card
        title="Départements"
        extra={<Button type="primary" icon={<Plus size={16} />} onClick={() => setEditingId("new")}>Ajouter</Button>}
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Direction", dataIndex: "direction_id", render: (id: string) => directionsList.find((d) => d.id === id)?.name ?? "-" },
            { title: "Nom", dataIndex: "name" },
            { title: "Code", dataIndex: "code" },
            {
              title: "Action",
              width: 100,
              fixed: "right",
              render: (_: unknown, r: Department) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button type="text" size="small" icon={<Pencil size={16} />} onClick={() => { setEditingId(r.id); form.setFieldsValue(r); }} />
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <Button type="text" danger size="small" icon={<Trash2 size={16} />} onClick={() => confirmDelete(r.name, async () => { await deleteDepartment(r.id); message.success("Supprimé"); load(); })} />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal title={viewingRow?.name ?? "Détails"} open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && <div className="text-sm"><p><strong>Code:</strong> {viewingRow.code ?? "-"}</p></div>}
        </Modal>
        <Modal title="Département" open={!!editingId} onCancel={() => setEditingId(null)} footer={null} destroyOnHidden>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId === "new") await createDepartment(v);
            else if (editingId) await updateDepartment(editingId, v);
            message.success("Enregistré");
            setEditingId(null);
            load();
          }}>
            <Form.Item name="direction_id" label="Direction" rules={[{ required: true }]}><Select options={directionsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="name" label="Nom" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="code" label="Code"><Input /></Form.Item>
            <Form.Item name="description" label="Description"><Input.TextArea /></Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Enregistrer</Button></Form.Item>
          </Form>
        </Modal>
      </Card>
    </>
  );
}
