"use client";

import { Card, Form, Input, Select, Button, Table, Modal, App, Space, Tooltip } from "antd";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { getAllProfiles, updateProfileAdmin, getRoles, getDirections, getDepartments, getServices } from "@/app/actions/entities";

export default function AdminAnnonceurs() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Record<string, unknown>[]>([]);
  const [rolesList, setRolesList] = useState<{ id: string; name: string }[]>([]);
  const [directionsList, setDirectionsList] = useState<{ id: string; name: string }[]>([]);
  const [departmentsList, setDepartmentsList] = useState<{ id: string; name: string }[]>([]);
  const [servicesList, setServicesList] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingRow, setViewingRow] = useState<Record<string, unknown> | null>(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [pf, ro, di, de, se] = await Promise.all([
        getAllProfiles(),
        getRoles(),
        getDirections(),
        getDepartments(null),
        getServices(null, null),
      ]);
      const advertisers = pf.filter(
        (p) =>
          (p.roles as { slug?: string })?.slug === "advertiser" ||
          (p as { role?: string }).role === "advertiser"
      );
      setList(advertisers);
      setRolesList(ro.map((r) => ({ id: r.id, name: r.name })));
      setDirectionsList(di.map((d) => ({ id: d.id, name: d.name })));
      setDepartmentsList(de.map((d) => ({ id: d.id, name: d.name })));
      setServicesList(se.map((s) => ({ id: s.id, name: s.name })));
    } catch {
      message.error("Erreur chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Annonceurs</h1>
      <Card title="Profils annonceurs" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Email", dataIndex: "email" },
            { title: "Entreprise", dataIndex: "company_name" },
            {
              title: "Rôle",
              dataIndex: ["roles", "name"],
              render: (_: unknown, r: Record<string, unknown>) =>
                (r.roles as { name?: string })?.name ?? ((r as { role?: string }).role === "advertiser" ? "Annonceur" : "-"),
            },
            { title: "Direction", dataIndex: ["directions", "name"], render: (_: unknown, r: Record<string, unknown>) => (r.directions as { name?: string })?.name ?? "-" },
            { title: "Département", dataIndex: ["departments", "name"] },
            { title: "Service", dataIndex: ["services", "name"] },
            {
              title: "Action",
              width: 120,
              fixed: "right",
              render: (_: unknown, r: Record<string, unknown>) => (
                <Space size="small">
                  <Tooltip title="Voir">
                    <Button type="text" size="small" icon={<Eye size={16} />} onClick={() => setViewingRow(r)} />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button
                      type="text"
                      size="small"
                      icon={<Pencil size={16} />}
                      onClick={() => {
                        setEditingId(r.id as string);
                        form.setFieldsValue({
                          role_id: (r.roles as { id?: string })?.id,
                          direction_id: (r.directions as { id?: string })?.id,
                          department_id: (r.departments as { id?: string })?.id,
                          service_id: (r.services as { id?: string })?.id,
                          company_name: r.company_name,
                        });
                      }}
                    />
                  </Tooltip>
                  <Tooltip title="Supprimer">
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<Trash2 size={16} />}
                      onClick={() => {
                        modal.confirm({
                          title: "Supprimer cet annonceur ?",
                          okText: "Supprimer",
                          okButtonProps: { danger: true },
                          cancelText: "Annuler",
                          onOk: () => message.warning("Suppression non disponible."),
                        });
                      }}
                    />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal title="Détails annonceur" open={!!viewingRow} onCancel={() => setViewingRow(null)} footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}>
          {viewingRow && (
            <div className="space-y-1 text-sm">
              <p><strong>Email:</strong> {(viewingRow.email as string) ?? "-"}</p>
              <p><strong>Entreprise:</strong> {(viewingRow.company_name as string) ?? "-"}</p>
              <p><strong>Rôle:</strong> {(viewingRow.roles as { name?: string })?.name ?? ((viewingRow as { role?: string }).role === "advertiser" ? "Annonceur" : "-")}</p>
              <p><strong>Direction:</strong> {(viewingRow.directions as { name?: string })?.name ?? "-"}</p>
              <p><strong>Département:</strong> {(viewingRow.departments as { name?: string })?.name ?? "-"}</p>
              <p><strong>Service:</strong> {(viewingRow.services as { name?: string })?.name ?? "-"}</p>
            </div>
          )}
        </Modal>
        <Modal title="Modifier l'annonceur" open={!!editingId} onCancel={() => setEditingId(null)} footer={null} destroyOnHidden>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId) {
              await updateProfileAdmin(editingId, v);
              message.success("Enregistré");
              setEditingId(null);
              load();
            }
          }}>
            <Form.Item name="role_id" label="Rôle"><Select allowClear options={rolesList.map((r) => ({ value: r.id, label: r.name }))} /></Form.Item>
            <Form.Item name="direction_id" label="Direction"><Select allowClear options={directionsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="department_id" label="Département"><Select allowClear options={departmentsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="service_id" label="Service"><Select allowClear options={servicesList.map((s) => ({ value: s.id, label: s.name }))} /></Form.Item>
            <Form.Item name="company_name" label="Entreprise"><Input /></Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Enregistrer</Button></Form.Item>
          </Form>
        </Modal>
      </Card>
    </>
  );
}
