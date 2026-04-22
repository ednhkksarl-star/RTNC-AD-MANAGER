"use client";

import { Card, Form, Input, Select, Button, Table, Space, Modal, App, Tooltip } from "antd";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { getDirections, getDepartments, getServices, createService, updateService, deleteService } from "@/app/actions/entities";
import type { Service } from "@/types/supabase";

export default function AdminServices() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Service[]>([]);
  const [directionsList, setDirectionsList] = useState<{ id: string; name: string }[]>([]);
  const [departmentsList, setDepartmentsList] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRow, setViewingRow] = useState<Service | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [di, de, se] = await Promise.all([getDirections(), getDepartments(null), getServices(null, null)]);
      setDirectionsList(di.map((d) => ({ id: d.id, name: d.name })));
      setDepartmentsList(de.map((d) => ({ id: d.id, name: d.name })));
      setList(se);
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
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Services</h1>
      <Card
        title="Services"
        extra={<Button type="primary" icon={<Plus size={16} />} onClick={() => setEditingId("new")}>Ajouter</Button>}
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Direction", dataIndex: "direction_id", render: (id: string) => (id && directionsList.find((d) => d.id === id)?.name) ?? "-" },
            { title: "Département", dataIndex: "department_id", render: (id: string) => (id && departmentsList.find((d) => d.id === id)?.name) ?? "-" },
            { title: "Nom", dataIndex: "name" },
            { title: "Code", dataIndex: "code" },
            {
              title: "Action",
              width: 100,
              fixed: "right",
              render: (_: unknown, r: Service) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button type="text" size="small" icon={<Pencil size={16} />} onClick={() => { setEditingId(r.id); form.setFieldsValue(r); }} />
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <Button type="text" danger size="small" icon={<Trash2 size={16} />} onClick={() => confirmDelete(r.name, async () => { await deleteService(r.id); message.success("Supprimé"); load(); })} />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal title={viewingRow?.name ?? "Détails"} open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && <div className="text-sm"><p><strong>Code:</strong> {viewingRow.code ?? "-"}</p></div>}
        </Modal>
        <Modal title="Service" open={!!editingId} onCancel={() => setEditingId(null)} footer={null} destroyOnHidden>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId === "new") await createService(v);
            else if (editingId) await updateService(editingId, v);
            message.success("Enregistré");
            setEditingId(null);
            load();
          }}>
            <Form.Item name="direction_id" label="Direction"><Select allowClear options={directionsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="department_id" label="Département"><Select allowClear options={departmentsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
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
