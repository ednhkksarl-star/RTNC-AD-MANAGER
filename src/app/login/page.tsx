"use client";

import { Form, Input, Button, App } from "antd";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { Check, ArrowLeft } from "lucide-react";

const PRIMARY = "#e63946";
const PRIMARY_LIGHT = "#f24e60";
const PRIMARY_DARK = "#c1121f";
/* Couleurs vives type capture 2 + jaune */
const ROYAL_BLUE = "#1e3a8a";
const MEDIUM_BLUE = "#3b82f6";
const LIME = "#22c55e";
const ORANGE = "#f97316";
const YELLOW = "#eab308";

export default function LoginPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const { signIn } = useAuth();
  const router = useRouter();

  const onFinish = async (values: { email: string; password: string }) => {
    const { error } = await signIn(values.email, values.password);
    if (error) {
      message.error(error.message || "Connexion impossible");
      return;
    }
    message.success("Connexion réussie");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] p-4">
      <div className="flex w-full max-w-4xl overflow-hidden rounded-2xl shadow-xl">
        {/* Gauche - formulaire */}
        <div className="flex flex-1 flex-col justify-center p-8 sm:p-12" style={{ background: "#dcfce7" }}>
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            <ArrowLeft size={16} />
            Retour à l&apos;accueil
          </Link>
          <div className="mb-8 flex gap-8 border-b border-gray-200 pb-4">
            <Link
              href="/login"
              className="border-b-2 pb-2 font-semibold transition-colors"
              style={{ borderColor: YELLOW, color: ORANGE }}
            >
              CONNEXION
            </Link>
            <Link
              href="/register"
              className="pb-2 text-gray-500 transition-colors hover:text-gray-800"
            >
              CRÉER UN COMPTE
            </Link>
          </div>
          <h1 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
            Bon retour !
          </h1>
          <p className="mb-8 text-gray-600">
            Accédez à votre tableau de bord publicitaire.
          </p>
          <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
            <Form.Item
              name="email"
              label={<span className="text-xs font-semibold uppercase tracking-wider text-gray-500">E-mail</span>}
              rules={[{ required: true }, { type: "email" }]}
            >
              <Input
                type="email"
                placeholder="vous@exemple.com"
                size="large"
                autoComplete="email"
                className="rounded-lg"
              />
            </Form.Item>
            <Form.Item
              name="password"
              label={<span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Mot de passe</span>}
              rules={[{ required: true }]}
            >
              <Input.Password
                placeholder="••••••••"
                size="large"
                autoComplete="current-password"
                className="rounded-lg"
              />
            </Form.Item>
            <Form.Item className="mb-0 mt-6">
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                className="rounded-lg font-semibold"
                style={{ background: ORANGE, borderColor: ORANGE }}
              >
                Se connecter
              </Button>
            </Form.Item>
          </Form>
        </div>
        {/* Droite - panneau promo (couleurs vives capture 2 + jaune) */}
        <div
          className="hidden flex-1 flex-col justify-center p-8 sm:flex sm:p-12"
          style={{
            background: ROYAL_BLUE,
          }}
        >
          <div className="mb-8 flex justify-center">
            <div
              className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full p-3"
              style={{ background: ORANGE, boxShadow: "0 4px 20px rgba(249,115,22,0.4)" }}
            >
              <Image
                src="/Logo-Rtnc.png"
                alt="RTNC"
                fill
                className="object-contain brightness-0 invert"
                sizes="80px"
              />
            </div>
          </div>
          <h2 className="mb-4 text-center text-xl font-bold leading-snug text-white sm:text-2xl">
            La data au service de vos campagnes
          </h2>
          <p className="mb-8 text-center text-sm leading-relaxed text-white/95">
            En créant un compte, vous accédez à l&apos;inventaire certifié des
            chaînes TV et Radio RTNC et aux outils de monitoring en temps réel.
          </p>
          <ul className="space-y-4 text-white/95">
            <li className="flex items-center gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ background: LIME }}
              >
                <Check size={14} className="text-white" strokeWidth={3} />
              </span>
              <span className="text-sm font-medium">Accès illimité aux tarifs</span>
            </li>
            <li className="flex items-center gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ background: YELLOW }}
              >
                <Check size={14} className="text-white" strokeWidth={3} />
              </span>
              <span className="text-sm font-medium">Plan média 30 jours en temps réel</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
