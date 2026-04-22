"use client";

import { Card, Row, Col } from "antd";
import Link from "next/link";
import { Calendar, Tv, Settings } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { Skeleton, Empty } from "antd";

const shortcuts = [
  { href: "/plan-media", icon: Calendar, label: "Plan Média 30 jours", desc: "Gérer les créneaux et les règles horaires" },
  { href: "/catalogue", icon: Tv, label: "Catalogue chaînes", desc: "Voir les chaînes TV et Radio" },
];

export default function DirectionProgrammesPage() {
  const { isDirectionProgrammes, loading } = useRole();

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (!isDirectionProgrammes) {
    return (
      <Card>
        <Empty description="Accès réservé à la Direction des Programmes." />
      </Card>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Direction des Programmes</h1>
      <p className="mb-8 text-gray-600">
        Gérer la grille des programmes, les créneaux publicitaires et les règles horaires (Libre, Non dispo., Émission État).
      </p>
      <Row gutter={[16, 16]}>
        {shortcuts.map(({ href, icon: Icon, label, desc }) => (
          <Col key={href} xs={24} sm={12} lg={6}>
            <Link href={href}>
              <Card
                hoverable
                className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
                styles={{ body: { display: "flex", alignItems: "center", gap: 16 } }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/20">
                  <Icon size={24} className="text-emerald-700" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
      <Card className="mt-6 border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
            <Settings size={20} className="text-emerald-700" />
          </span>
          <div>
            <p className="font-medium text-gray-900">Règles horaires</p>
            <p className="text-sm text-gray-600">
              Sur le Plan Média, définissez des plages (ex. 06h00-08h59, 13h20-16h45) avec un statut : Libre, Non disponible ou Émission État. Utilisez le menu contextuel (clic droit) sur les créneaux pour les modifier.
            </p>
            <Link href="/plan-media" className="text-sm font-medium text-emerald-700 hover:underline">
              Aller au Plan Média →
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
