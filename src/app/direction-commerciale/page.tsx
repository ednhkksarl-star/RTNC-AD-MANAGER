"use client";

import { Card, Row, Col, Table } from "antd";
import { BarChart3, TrendingUp, Users, DollarSign } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { Skeleton, Empty } from "antd";
import { useEffect, useState } from "react";
import { getDashboardStats, getChannels } from "@/app/actions";
import type { Channel } from "@/types/supabase";

export default function DirectionCommercialePage() {
  const { isDirectionCommerciale, loading } = useRole();
  const [stats, setStats] = useState<{ totalSlots: number; availableSlots: number; bookedThisMonth: number; pendingValidation: number } | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);

  useEffect(() => {
    getChannels(false).then(setChannels);
  }, []);

  useEffect(() => {
    if (channels.length > 0) {
      Promise.all(channels.map((c) => getDashboardStats(c.id))).then((results) => {
        const agg = results.reduce(
          (acc, s) => ({
            totalSlots: acc.totalSlots + (s?.totalSlots ?? 0),
            availableSlots: acc.availableSlots + (s?.availableSlots ?? 0),
            bookedThisMonth: acc.bookedThisMonth + (s?.bookedThisMonth ?? 0),
            pendingValidation: acc.pendingValidation + (s?.pendingValidation ?? 0),
          }),
          { totalSlots: 0, availableSlots: 0, bookedThisMonth: 0, pendingValidation: 0 }
        );
        setStats(agg);
      });
    } else {
      getDashboardStats(null).then(setStats);
    }
  }, [channels.length]);

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (!isDirectionCommerciale) {
    return (
      <Card>
        <Empty description="Accès réservé à la Direction Commerciale." />
      </Card>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Direction Commerciale</h1>
      <p className="mb-8 text-gray-600">Vue d&apos;ensemble commercial : créneaux, ventes et réservations.</p>
      <Row gutter={[16, 16]} className="mb-8">
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20">
                <BarChart3 size={20} className="text-emerald-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalSlots ?? 0}</p>
                <p className="text-xs text-gray-500">Créneaux totaux (30j)</p>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20">
                <DollarSign size={20} className="text-blue-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.availableSlots ?? 0}</p>
                <p className="text-xs text-gray-500">Créneaux disponibles</p>
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/20">
                <TrendingUp size={20} className="text-violet-700" />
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
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20">
                <Users size={20} className="text-amber-700" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.pendingValidation ?? 0}</p>
                <p className="text-xs text-gray-500">En attente validation</p>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
      <Card title="Chaînes" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <Table
          dataSource={channels}
          rowKey="id"
          pagination={false}
          size="small"
          columns={[
            { title: "Nom", dataIndex: "name" },
            { title: "Type", dataIndex: "type" },
            { title: "Localisation", dataIndex: "location" },
          ]}
        />
      </Card>
    </div>
  );
}
