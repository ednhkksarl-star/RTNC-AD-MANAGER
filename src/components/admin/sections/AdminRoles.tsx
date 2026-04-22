"use client";

import { Card, Form, Input, Button, Table, Tag, Space, Modal, App, Tooltip } from "antd";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { getRoles, createRole, updateRole, deleteRole } from "@/app/actions/entities";
import type { Role } from "@/types/supabase";

export default function AdminRoles() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRow, setViewingRow] = useState<Role | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const data = await getRoles();
      setList(data);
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
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Rôles</h1>
      <Card
        title="Rôles et permissions"
        extra={<Button type="primary" icon={<Plus size={16} />} onClick={() => setEditingId("new")}>Ajouter</Button>}
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Nom", dataIndex: "name" },
            { title: "Slug", dataIndex: "slug" },
            { title: "Système", dataIndex: "is_system", render: (v: boolean) => (v ? <Tag>Oui</Tag> : null) },
            {
              title: "Action",
              width: 100,
              fixed: "right",
              render: (_: unknown, r: Role) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button type="text" size="small" icon={<Pencil size={16} />} onClick={() => { setEditingId(r.id); form.setFieldsValue(r); }} />
                  </Tooltip>
                  {!r.is_system && (
                    <Tooltip title="Supprimer">
                      <Button type="text" danger size="small" icon={<Trash2 size={16} />} onClick={() => confirmDelete(r.name, async () => { await deleteRole(r.id); message.success("Supprimé"); load(); })} />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
        />
        <Modal title={viewingRow?.name ?? "Détails"} open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && (
            <div className="text-sm">
              <p><strong>Slug:</strong> {viewingRow.slug}</p>
              <p><strong>Système:</strong> {viewingRow.is_system ? "Oui" : "Non"}</p>
            </div>
          )}
        </Modal>
        <Modal title="Rôle" open={!!editingId} onCancel={() => setEditingId(null)} footer={null} destroyOnHidden>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId === "new") await createRole(v);
            else if (editingId) await updateRole(editingId, v);
            message.success("Enregistré");
            setEditingId(null);
            load();
          }}>
            <Form.Item name="name" label="Nom" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item name="slug" label="Slug" rules={[{ required: true }]}><Input placeholder="ex: direction_censure" /></Form.Item>
            <Form.Item name="description" label="Description"><Input.TextArea /></Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Enregistrer</Button></Form.Item>
          </Form>
        </Modal>
      </Card>
    </>
  );
}
