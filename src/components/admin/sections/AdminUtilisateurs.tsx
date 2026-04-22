"use client";

import { Card, Form, Input, Select, Button, Table, Modal, App, Space, Tooltip } from "antd";
import { Eye, Pencil, Trash2, Plus } from "lucide-react";
import { getChannels } from "@/app/actions";
import { useState, useEffect } from "react";
import { getAllProfiles, updateProfileAdmin, createUserAdmin, getRoles, getDirections, getDepartments, getServices, getCurrentAdminProfile } from "@/app/actions/entities";

export default function AdminUtilisateurs() {
  const { message, modal } = App.useApp();
  const [list, setList] = useState<Record<string, unknown>[]>([]);
  const [rolesList, setRolesList] = useState<{ id: string; name: string; slug?: string }[]>([]);
  const [channelsList, setChannelsList] = useState<{ id: string; name: string; type?: string }[]>([]);
  const [adminChannelId, setAdminChannelId] = useState<string | null>(null);
  const [directionsList, setDirectionsList] = useState<{ id: string; name: string }[]>([]);
  const [departmentsList, setDepartmentsList] = useState<{ id: string; name: string }[]>([]);
  const [servicesList, setServicesList] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(null);
  const [viewingRow, setViewingRow] = useState<Record<string, unknown> | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form] = Form.useForm();
  const [createForm] = Form.useForm();

  useEffect(() => {
    if (createOpen) createForm.resetFields();
  }, [createOpen, createForm]);

  useEffect(() => {
    if (editingId && editingRow && editingId === (editingRow.id as string)) {
      form.setFieldsValue({
        role_id: (editingRow.roles as { id?: string })?.id,
        channel_id: (editingRow.channels as { id?: string })?.id ?? (editingRow.channel_id as string),
        direction_id: (editingRow.directions as { id?: string })?.id,
        department_id: (editingRow.departments as { id?: string })?.id,
        service_id: (editingRow.services as { id?: string })?.id,
        company_name: editingRow.company_name,
      });
    } else if (editingId === null) {
      setEditingRow(null);
    }
  }, [editingId, editingRow, form]);

  const load = async () => {
    setLoading(true);
    try {
      const adminProfile = await getCurrentAdminProfile();
      const channelId = adminProfile?.channel_id ?? null;
      setAdminChannelId(channelId);

      const [ch, ro, di, de, se, pf] = await Promise.all([
        getChannels(false),
        getRoles(),
        getDirections(),
        getDepartments(null),
        getServices(null, null),
        getAllProfiles(channelId ?? undefined),
      ]);
      setChannelsList(ch.map((c) => ({ id: c.id, name: c.name, type: c.type })));
      setList(pf);
      setRolesList(ro.map((r) => ({ id: r.id, name: r.name, slug: r.slug })));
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

  const rolesForCreateOptions = rolesList
    .filter((r) => (r as { slug?: string }).slug !== "advertiser")
    .map((r) => ({ value: r.id, label: r.name }));

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Utilisateurs</h1>
      <Card
        title="Tous les profils"
        extra={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
            Créer utilisateur
          </Button>
        }
        className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      >
        <Table
          loading={loading}
          dataSource={list}
          rowKey="id"
          scroll={{ x: "max-content" }}
          columns={[
            { title: "Email", dataIndex: "email" },
            { title: "Chaîne", dataIndex: ["channels", "name"], render: (_: unknown, r: Record<string, unknown>) => {
              const ch = r.channels as { name?: string; type?: string } | undefined;
              return ch?.name ? `${ch.name} (${ch.type ?? "-"})` : "-";
            } },
            { title: "Entreprise", dataIndex: "company_name" },
            { title: "Rôle", dataIndex: ["roles", "name"], render: (_: unknown, r: Record<string, unknown>) => (r.roles as { name?: string })?.name ?? "-" },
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
                    <Button
                      type="text"
                      size="small"
                      icon={<Eye size={16} />}
                      onClick={() => setViewingRow(r)}
                    />
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button
                      type="text"
                      size="small"
                      icon={<Pencil size={16} />}
                      onClick={() => {
                        setEditingRow(r);
                        setEditingId(r.id as string);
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
                          title: "Supprimer cet utilisateur ?",
                          content: "L'utilisateur ne pourra plus accéder à la plateforme.",
                          okText: "Supprimer",
                          okButtonProps: { danger: true },
                          cancelText: "Annuler",
                          onOk: async () => {
                            message.warning("Suppression non disponible. Contactez un administrateur système.");
                          },
                        });
                      }}
                    />
                  </Tooltip>
                </Space>
              ),
            },
          ]}
        />
        <Modal
          title="Détails utilisateur"
          open={!!viewingRow}
          onCancel={() => setViewingRow(null)}
          footer={<Button type="primary" onClick={() => setViewingRow(null)}>OK</Button>}
        >
          {viewingRow && (
            <div className="space-y-1 text-sm">
              <p><strong>Email:</strong> {(viewingRow.email as string) ?? "-"}</p>
              <p><strong>Chaîne:</strong> {(viewingRow.channels as { name?: string; type?: string })?.name ? `${(viewingRow.channels as { name?: string; type?: string }).name} (${(viewingRow.channels as { name?: string; type?: string }).type ?? "-"})` : "-"}</p>
              <p><strong>Entreprise:</strong> {(viewingRow.company_name as string) ?? "-"}</p>
              <p><strong>Rôle:</strong> {(viewingRow.roles as { name?: string })?.name ?? "-"}</p>
              <p><strong>Direction:</strong> {(viewingRow.directions as { name?: string })?.name ?? "-"}</p>
              <p><strong>Département:</strong> {(viewingRow.departments as { name?: string })?.name ?? "-"}</p>
              <p><strong>Service:</strong> {(viewingRow.services as { name?: string })?.name ?? "-"}</p>
            </div>
          )}
        </Modal>
        <Modal
          title="Créer un utilisateur"
          open={createOpen}
          onCancel={() => setCreateOpen(false)}
          footer={null}
          destroyOnHidden
        >
          <Form
            form={createForm}
            layout="vertical"
            onFinish={async (v) => {
              try {
                const channelId = adminChannelId ?? v.channel_id;
                if (!channelId) {
                  message.error("Veuillez sélectionner une chaîne");
                  return;
                }
                await createUserAdmin({
                  email: v.email,
                  password: v.password,
                  role_id: v.role_id,
                  channel_id: channelId,
                  direction_id: v.direction_id ?? null,
                  department_id: v.department_id ?? null,
                  service_id: v.service_id ?? null,
                  company_name: v.company_name ?? null,
                });
                message.success("Utilisateur créé");
                setCreateOpen(false);
                createForm.resetFields();
                load();
              } catch (e) {
                message.error(e instanceof Error ? e.message : "Erreur création");
              }
            }}
          >
            <Form.Item name="email" label="E-mail" rules={[{ required: true }, { type: "email" }]}><Input /></Form.Item>
            <Form.Item name="password" label="Mot de passe" rules={[{ required: true, min: 6 }]}><Input.Password /></Form.Item>
            {adminChannelId ? (
              <Form.Item label="Chaîne">
                <Input value={channelsList.find((c) => c.id === adminChannelId)?.name ?? adminChannelId} disabled />
              </Form.Item>
            ) : (
              <Form.Item name="channel_id" label="Chaîne" rules={[{ required: true, message: "Sélectionnez la chaîne" }]}>
                <Select
                  placeholder="Choisir la chaîne TV ou Radio"
                  options={channelsList.map((c) => ({ value: c.id, label: `${c.name} (${c.type ?? "-"})` }))}
                />
              </Form.Item>
            )}
            <Form.Item name="role_id" label="Rôle" rules={[{ required: true }]}>
              <Select placeholder="Choisir (Annonceurs s'inscrivent via /register)" options={rolesForCreateOptions} />
            </Form.Item>
            <Form.Item name="direction_id" label="Direction"><Select allowClear options={directionsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="department_id" label="Département"><Select allowClear options={departmentsList.map((d) => ({ value: d.id, label: d.name }))} /></Form.Item>
            <Form.Item name="service_id" label="Service"><Select allowClear options={servicesList.map((s) => ({ value: s.id, label: s.name }))} /></Form.Item>
            <Form.Item name="company_name" label="Entreprise"><Input /></Form.Item>
            <Form.Item><Button type="primary" htmlType="submit">Créer</Button></Form.Item>
          </Form>
        </Modal>
        <Modal title="Modifier l'utilisateur" open={!!editingId} onCancel={() => { setEditingId(null); setEditingRow(null); form.resetFields(); }} footer={null}>
          <Form form={form} layout="vertical" onFinish={async (v) => {
            if (editingId) {
              await updateProfileAdmin(editingId, v);
              message.success("Enregistré");
              setEditingId(null);
              load();
            }
          }}>
            <Form.Item name="role_id" label="Rôle"><Select allowClear options={rolesList.map((r) => ({ value: r.id, label: r.name }))} /></Form.Item>
            {!adminChannelId && (
              <Form.Item name="channel_id" label="Chaîne">
                <Select
                  allowClear
                  placeholder="Chaîne TV ou Radio"
                  options={channelsList.map((c) => ({ value: c.id, label: `${c.name} (${c.type ?? "-"})` }))}
                />
              </Form.Item>
            )}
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
