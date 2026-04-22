"use client";

import { Card, Row, Col } from "antd";
import Link from "next/link";
import { Megaphone, CalendarDays, FileVideo, History, Rocket } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { Skeleton, Empty } from "antd";

const shortcuts = [
  { href: "/plan-media", icon: CalendarDays, label: "Plan Média", desc: "Réserver des créneaux publicitaires" },
  { href: "/campagne", icon: Rocket, label: "Lancer une campagne", desc: "Créer et soumettre une campagne" },
  { href: "/ma-campagne", icon: FileVideo, label: "Ma Campagne", desc: "Suivre vos campagnes en cours" },
  { href: "/reservations", icon: History, label: "Historique réservations", desc: "Voir vos réservations passées" },
];

export default function AnnonceurPage() {
  const { isAnnonceur, loading } = useRole();

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (!isAnnonceur) {
    return (
      <Card>
        <Empty description="Accès réservé aux annonceurs." />
      </Card>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Espace Annonceur</h1>
      <p className="mb-8 text-gray-600">Réservez des créneaux, lancez des campagnes et suivez vos spots.</p>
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
    </div>
  );
}
