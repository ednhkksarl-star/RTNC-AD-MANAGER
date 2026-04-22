"use client";

import { Card, Table, Button, Form, Input, Select, TimePicker, App, Modal } from "antd";
import { Plus, Trash2 } from "lucide-react";
import { useState, useCallback } from "react";
import dayjs from "dayjs";
import {
  createSlotTimeRule,
  deleteSlotTimeRule,
  type SlotTimeRule,
} from "@/app/actions";

const DAYS = [
  { value: 0, label: "Dimanche" },
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
];

const STATUS_OPTIONS = [
  { value: "available", label: "Libre" },
  { value: "locked", label: "Non disponible" },
  { value: "locked_emission", label: "Émission État" },
];

type Props = {
  channelId: string | null;
  rules: SlotTimeRule[];
  onRefresh: () => void;
};

export default function SlotTimeRulesManager({ channelId, rules, onRefresh }: Props) {
  const { message, modal } = App.useApp();
  const [form] = Form.useForm();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = useCallback(async () => {
    if (!channelId) return;
    const v = await form.validateFields();
    const startTime = v.start_time ? (v.start_time as dayjs.Dayjs).format("HH:mm:ss") : "06:00:00";
    const endTime = v.end_time ? (v.end_time as dayjs.Dayjs).format("HH:mm:ss") : "08:59:00";
    setSubmitting(true);
    try {
      const { ok, error } = await createSlotTimeRule({
        channel_id: channelId,
        day_of_week: v.day_of_week,
        start_time: startTime,
        end_time: endTime,
        status: v.status,
        name: v.name || null,
      });
      if (ok) {
        message.success("Règle ajoutée.");
        form.resetFields();
        setModalOpen(false);
        onRefresh();
      } else {
        message.error(error ?? "Erreur");
      }
    } finally {
      setSubmitting(false);
    }
  }, [channelId, form, onRefresh]);

  const handleDelete = useCallback(
    async (id: string) => {
      modal.confirm({
        title: "Supprimer cette règle ?",
        content: "Les créneaux concernés reprendront leur statut par défaut.",
        okText: "Supprimer",
        okType: "danger",
        cancelText: "Annuler",
        onOk: async () => {
          const { ok, error } = await deleteSlotTimeRule(id);
          if (ok) {
            message.success("Règle supprimée.");
            onRefresh();
          } else {
            message.error(error ?? "Erreur");
          }
        },
      });
    },
    [onRefresh]
  );

  const formatTime = (t: string) => {
    const [h, m] = t.split(":");
    return `${h.padStart(2, "0")}h${(m || "00").padStart(2, "0")}`;
  };

  if (!channelId) return null;

  return (
    <Card
      title="Règles horaires"
      className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
      extra={
        <Button type="primary" size="small" icon={<Plus size={14} />} onClick={() => setModalOpen(true)}>
          Ajouter une règle
        </Button>
      }
    >
      <p className="mb-4 text-xs text-gray-600">
        Définissez des plages (ex. 06h00-08h59, 13h20-16h45) avec un statut : Libre, Non dispo., Émission État. Ces
        règles remplacent le statut par défaut des créneaux.
      </p>
      <Table
        size="small"
        dataSource={rules}
        rowKey="id"
        pagination={false}
        columns={[
          {
            title: "Jour",
            dataIndex: "day_of_week",
            key: "day",
            width: 110,
            render: (d: number) => DAYS.find((x) => x.value === d)?.label ?? d,
          },
          {
            title: "Début",
            dataIndex: "start_time",
            key: "start",
            width: 80,
            render: formatTime,
          },
          {
            title: "Fin",
            dataIndex: "end_time",
            key: "end",
            width: 80,
            render: formatTime,
          },
          {
            title: "Statut",
            dataIndex: "status",
            key: "status",
            width: 120,
            render: (s: string) => STATUS_OPTIONS.find((x) => x.value === s)?.label ?? s,
          },
          { title: "Nom", dataIndex: "name", key: "name", ellipsis: true },
          {
            title: "",
            key: "action",
            width: 60,
            render: (_, r: SlotTimeRule) => (
              <Button type="text" size="small" danger icon={<Trash2 size={14} />} onClick={() => handleDelete(r.id)} />
            ),
          },
        ]}
      />

      <Modal
        title="Nouvelle règle horaire"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
        confirmLoading={submitting}
        okText="Ajouter"
      >
        <Form form={form} layout="vertical" initialValues={{ day_of_week: 1, status: "locked" }}>
          <Form.Item name="day_of_week" label="Jour" rules={[{ required: true }]}>
            <Select options={DAYS} placeholder="Choisir" />
          </Form.Item>
          <Form.Item name="start_time" label="Heure de début (ex. 06h00)" rules={[{ required: true }]} initialValue={dayjs("06:00", "HH:mm")}>
            <TimePicker format="HH:mm" minuteStep={1} className="w-full" showSecond={false} />
          </Form.Item>
          <Form.Item name="end_time" label="Heure de fin (ex. 08h59, 16h45)" rules={[{ required: true }]} initialValue={dayjs("08:59", "HH:mm")}>
            <TimePicker format="HH:mm" minuteStep={1} className="w-full" showSecond={false} />
          </Form.Item>
          <Form.Item name="status" label="Statut" rules={[{ required: true }]}>
            <Select options={STATUS_OPTIONS} placeholder="Choisir" />
          </Form.Item>
          <Form.Item name="name" label="Nom (optionnel)">
            <Input placeholder="Ex: Matinée info" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
