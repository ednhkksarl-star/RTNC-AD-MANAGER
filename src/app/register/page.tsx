"use client";

import { Form, Input, Button, Select, App, Result } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { Check, ArrowLeft } from "lucide-react";

export default function RegisterPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const { signUp } = useAuth();
  const router = useRouter();

  const [successData, setSuccessData] = useState<{ email: string } | null>(null);

  const onFinish = async (values: {
    email: string;
    password: string;
    prenom?: string;
    nom?: string;
    societe?: string;
    telephone?: string;
    role?: string;
    secteurs?: string[];
  }) => {
    const { data, error } = await signUp(values.email, values.password, {
      emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/login` : undefined,
    });
    if (error) {
      const details = (error as { details?: string }).details;
      const msg = details
        ? `${error.message} (${details})`
        : (error.message || "Inscription impossible");
      message.error(msg);
      return;
    }
    if (data.user) {
      try {
        const { updateProfileAfterSignup } = await import("@/app/actions/entities");
        await updateProfileAfterSignup(data.user.id, {
          company_name: values.societe || null,
          sectors: values.secteurs && values.secteurs.length > 0 ? values.secteurs : null,
        });
      } catch {
        message.warning(
          "Compte créé mais mise à jour du profil incomplète. Vous pouvez vous connecter."
        );
      }
      setSuccessData({ email: values.email });
      return;
    }
    router.push("/login");
    router.refresh();
  };

  const PRIMARY = "#e63946";
  const PRIMARY_LIGHT = "#f24e60";
  const PRIMARY_DARK = "#c1121f";
  const ROYAL_BLUE = "#1e3a8a";
  const MEDIUM_BLUE = "#3b82f6";
  const LIME = "#22c55e";
  const ORANGE = "#f97316";
  const YELLOW = "#eab308";

  if (successData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] p-4">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl" style={{ background: "#dcfce7" }}>
          <Result
            status="success"
            title="Inscription annonceur réussie"
            subTitle={
              <span>
                Un email de confirmation a été envoyé à <strong>{successData.email}</strong>.
                Consultez votre boîte de réception et cliquez sur le lien pour activer votre compte annonceur,
                puis connectez-vous pour accéder à la plateforme RTNC.
              </span>
            }
            extra={[
              <Button type="primary" key="login" size="large" onClick={() => router.push("/login")}>
                Aller à la connexion
              </Button>,
            ]}
          />
          <p className="mt-4 text-center text-sm text-gray-500">
            Pas reçu l&apos;email ? Vérifiez vos spams ou réessayez dans quelques minutes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] p-4">
        <div className="flex w-full max-w-5xl overflow-hidden rounded-2xl shadow-xl">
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
              <Link href="/login" className="pb-2 text-gray-500 transition-colors hover:text-gray-800">
                CONNEXION
              </Link>
              <Link
                href="/register"
                className="border-b-2 pb-2 font-semibold transition-colors"
                style={{ borderColor: YELLOW, color: ORANGE }}
              >
                INSCRIPTION ANNONCEUR
              </Link>
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
              Inscription Annonceur
            </h1>
            <p className="mb-8 text-gray-600">
              Créez votre compte annonceur pour réserver des créneaux publicitaires sur les chaînes RTNC.
            </p>
            <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Form.Item name="prenom" label="Prénom">
                  <Input placeholder="Prénom" autoComplete="given-name" />
                </Form.Item>
                <Form.Item name="nom" label="Nom">
                  <Input placeholder="Nom" autoComplete="family-name" />
                </Form.Item>
              </div>
              <Form.Item
                name="email"
                label="E-mail"
                rules={[{ required: true }, { type: "email" }]}
              >
                <Input type="email" placeholder="vous@exemple.com" autoComplete="email" />
              </Form.Item>
              <Form.Item
                name="password"
                label="Mot de passe"
                rules={[{ required: true, min: 6 }]}
              >
                <Input.Password placeholder="••••••••" autoComplete="new-password" />
              </Form.Item>
              <Form.Item name="societe" label="Société">
                <Input placeholder="Société / Agence" autoComplete="organization" />
              </Form.Item>
              <Form.Item name="telephone" label="Téléphone">
                <Input placeholder="+243..." autoComplete="tel" />
              </Form.Item>
              <div className="grid gap-4 sm:grid-cols-2">
                <Form.Item name="role" label="Fonction">
                  <Select
                    placeholder="Choisissez..."
                    options={[
                      { value: "directeur_marketing", label: "Directeur Marketing" },
                      { value: "media", label: "Média & Communication" },
                      { value: "autre", label: "Autre" },
                    ]}
                  />
                </Form.Item>
                <Form.Item name="secteurs" label="Secteurs">
                  <Select
                    mode="multiple"
                    placeholder="Choisissez un ou plusieurs secteurs..."
                    options={[
                      { value: "media", label: "Média & Communication" },
                      { value: "retail", label: "Distribution" },
                      { value: "finance", label: "Finance & Assurances" },
                      { value: "sante", label: "Santé & Pharmacie" },
                      { value: "tech", label: "Technologie" },
                      { value: "autre", label: "Autre" },
                    ]}
                  />
                </Form.Item>
              </div>
              <Form.Item className="mb-0 mt-6">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  className="rounded-lg font-semibold"
                  style={{ background: ORANGE, borderColor: ORANGE }}
                >
                  Créer mon compte annonceur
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
