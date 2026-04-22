"use client";

import { Row, Col, Skeleton, Empty } from "antd";
import { CalendarDays, Tv, TrendingUp, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { useChannel } from "@/hooks/useChannel";
import { getDashboardStats } from "@/app/actions";
import StatCard from "@/components/dashboard/StatCard";
import DashboardCard from "@/components/dashboard/DashboardCard";
import ApercuPanel from "@/components/dashboard/ApercuPanel";

export default function DashboardPage() {
  const { channelId } = useChannel();
  const [stats, setStats] = useState<{
    totalSlots: number;
    availableSlots: number;
    bookedThisMonth: number;
    pendingValidation: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats(channelId).then(setStats).finally(() => setLoading(false));
  }, [channelId]);

  if (loading) {
    return (
      <div className="flex gap-6">
        <div className="flex-1">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Tableau de bord</h1>
            <p className="mt-1 text-sm text-gray-500">Vue d&apos;ensemble de vos créneaux et campagnes</p>
          </div>
          <Row gutter={[16, 16]}>
            {[1, 2, 3].map((i) => (
              <Col key={i} xs={24} sm={12} lg={8}>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                  <Skeleton active />
                </div>
              </Col>
            ))}
          </Row>
        </div>
        <div className="hidden w-80 shrink-0 lg:block">
          <Skeleton active paragraph={{ rows: 6 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-1">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Vue d&apos;ensemble de vos créneaux et campagnes
          </p>
        </div>
        {!channelId ? (
          <DashboardCard borderColor="blue" className="flex min-h-[280px] flex-col items-center justify-center">
            <Empty
              description={
                <span className="text-gray-600">
                  Sélectionnez une chaîne dans le header pour voir les statistiques.
                </span>
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </DashboardCard>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} lg={8}>
                <StatCard
                  title="Créneaux disponibles"
                  value={stats?.availableSlots ?? 0}
                  prefix={<CalendarDays size={22} />}
                  subtitle="Sur les 30 prochains jours"
                  borderColor="emerald"
                />
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <StatCard
                  title="Réservations ce mois"
                  value={stats?.bookedThisMonth ?? 0}
                  prefix={<Tv size={22} />}
                  borderColor="blue"
                />
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <StatCard
                  title="En attente validation"
                  value={stats?.pendingValidation ?? 0}
                  prefix={<TrendingUp size={22} />}
                  borderColor="violet"
                />
              </Col>
            </Row>
            <DashboardCard className="mt-6" borderColor="violet">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e63946]/10">
                  <Clock size={20} className="text-[#e63946]" />
                </span>
                <div>
                  <p className="font-medium text-gray-900">
                    Bienvenue sur RTNC Ad Manager
                  </p>
                  <p className="mt-0.5 text-sm text-gray-600">
                    Accédez au <strong className="text-gray-800">Plan Média 30 jours</strong> pour
                    réserver des créneaux publicitaires sur la chaîne sélectionnée.
                  </p>
                </div>
              </div>
            </DashboardCard>
          </>
        )}
      </div>
      <aside className="hidden w-80 shrink-0 lg:block">
        <ApercuPanel />
      </aside>
    </div>
  );
}
