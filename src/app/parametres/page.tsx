"use client";

import { Form, Input, Button, Skeleton, App } from "antd";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getProfile, updateProfile } from "@/app/actions";

export default function ParametresPage() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    getProfile(user.id).then((profile) => {
      if (profile) {
        form.setFieldsValue({ company_name: profile.company_name ?? "" });
      }
      setLoading(false);
    });
  }, [user?.id, form]);

  const onFinish = async (values: { company_name?: string }) => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.id, { company_name: values.company_name });
      message.success("Profil enregistré");
    } catch {
      message.error("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Paramètres</h1>
          <p className="mt-1 text-sm text-gray-500">Gérez votre profil et vos préférences</p>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-[#f0fdf4] p-8 shadow-sm">
          <p className="text-gray-600">Connectez-vous pour modifier votre profil.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Paramètres</h1>
        <p className="mt-1 text-sm text-gray-500">Gérez votre profil et vos préférences</p>
      </div>
      <div className="max-w-xl rounded-xl border border-emerald-200/80 bg-[#f0fdf4] p-6 shadow-sm sm:p-8" style={{ backgroundColor: "#f0fdf4" }}>
        <h2 className="mb-6 border-b border-gray-100 pb-3 text-lg font-semibold text-gray-900">
          Mon entreprise
        </h2>
        {loading ? (
          <Skeleton active />
        ) : (
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item
              name="company_name"
              label={<span className="text-sm font-medium text-gray-700">Nom de l&apos;entreprise</span>}
            >
              <Input placeholder="Société / Agence" size="large" className="rounded-lg" />
            </Form.Item>
            <Form.Item className="mb-0">
              <Button
                type="primary"
                htmlType="submit"
                loading={saving}
                size="large"
                className="min-w-[140px] rounded-lg font-semibold"
                style={{ background: "#e63946", borderColor: "#e63946" }}
              >
                Enregistrer
              </Button>
            </Form.Item>
          </Form>
        )}
      </div>
    </div>
  );
}
