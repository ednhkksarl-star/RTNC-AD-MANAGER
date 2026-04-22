"use client";

import { Card, Row, Col, Table } from "antd";
import { Wallet, TrendingUp, Clock, CreditCard } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { Skeleton, Empty } from "antd";
import { useEffect, useState } from "react";
import { getDashboardStats } from "@/app/actions";

export default function DirectionFinancePage() {
  const { isDirectionFinance, loading } = useRole();
  const [stats, setStats] = useState<{ totalSlots: number; availableSlots: number; bookedThisMonth: number; pendingValidation: number } | null>(null);

  useEffect(() => {
    getDashboardStats(null).then(setStats);
  }, []);

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (!isDirectionFinance) {
    return (
      <Card>
        <Empty description="Accès réservé à la Direction Financière." />
      </Card>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Direction Financière</h1>
      <p className="mb-8 text-gray-600">Suivi des paiements et facturation des réservations.</p>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
                <Wallet size={20} className="text-emerald-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.bookedThisMonth ?? 0}</p>
                <p className="text-xs text-gray-500">Réservations ce mois</p>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/20">
                <Clock size={20} className="text-violet-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.pendingValidation ?? 0}</p>
                <p className="text-xs text-gray-500">En attente validation</p>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20">
                <CreditCard size={20} className="text-blue-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">—</p>
                <p className="text-xs text-gray-500">Paiements ce mois</p>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20">
                <TrendingUp size={20} className="text-amber-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">—</p>
                <p className="text-xs text-gray-500">CA prévisionnel</p>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
      <Card title="Réservations et paiements" className="mt-6 border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <p className="text-sm text-gray-500">
          Le module de suivi des paiements et facturation sera alimenté par les statuts de paiement des réservations (pending, paid, failed, refunded).
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Consultez l&apos;onglet « Validation réservations » dans l&apos;Admin pour suivre les réservations en attente.
        </p>
      </Card>
    </div>
  );
}
