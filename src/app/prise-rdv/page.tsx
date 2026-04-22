"use client";

import { Card, Form, Input, Button, Select, DatePicker, App } from "antd";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, User, Mail, FileText } from "lucide-react";

const { TextArea } = Input;

export default function PriseRDVPage() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const [form] = Form.useForm();

  const onFinish = (values: Record<string, unknown>) => {
    message.success(
      "Demande envoyée. Nous vous recontacterons pour confirmer la disponibilité."
    );
    form.resetFields();
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <span className="text-gray-600">Agence</span>
        <span className="font-medium text-[#e63946]">Rendez-vous</span>
      </div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Prise de Rendez-vous</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Planifiez une rencontre avec nos experts</p>

      <Card className="max-w-2xl border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <div
          className="mb-6 flex items-center gap-3 rounded-t-lg px-4 py-3"
          style={{ background: "#e63946" }}
        >
          <Calendar size={24} className="text-white" />
          <div>
            <h3 className="font-semibold text-white">Planifier une rencontre</h3>
            <p className="text-sm text-white/90">
              Remplissez ce formulaire pour fixer un créneau avec nos experts.
            </p>
          </div>
        </div>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            nom: user?.email?.split("@")[0] ?? "",
            email: user?.email ?? "votre@email.com",
          }}
        >
          <Form.Item
            name="nom"
            label="Nom du demandeur"
            rules={[{ required: true }]}
          >
            <Input prefix={<User size={16} />} placeholder="Votre nom" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email de contact"
            rules={[{ required: true }, { type: "email" }]}
          >
            <Input prefix={<Mail size={16} />} placeholder="votre@email.com" />
          </Form.Item>
          <Form.Item
            name="nature"
            label="Nature du projet"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Choisissez une option..."
              options={[
                { value: "campagne_tv", label: "Campagne TV" },
                { value: "campagne_radio", label: "Campagne Radio" },
                { value: "conseil", label: "Conseil média" },
                { value: "devis", label: "Demande de devis" },
                { value: "autre", label: "Autre" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="date_heure"
            label="Date et Heure souhaitées"
            rules={[{ required: true }]}
          >
            <DatePicker showTime className="w-full" format="DD/MM/YYYY HH:mm" />
          </Form.Item>
          <p className="mb-4 text-xs text-gray-600">
            Nous vous recontacterons pour confirmer la disponibilité.
          </p>
          <Form.Item name="details" label="Détails de votre besoin">
            <TextArea
              rows={4}
              placeholder="Expliquez-nous brièvement l'objectif de ce rendez-vous..."
            />
          </Form.Item>
          <Form.Item>
            <div className="flex gap-2">
              <Button
                danger
                onClick={() => form.resetFields()}
              >
                Annuler
              </Button>
              <Button type="primary" htmlType="submit" icon={<FileText size={16} />}>
                Envoyer la demande
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
