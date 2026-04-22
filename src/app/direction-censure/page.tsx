"use client";

import { useRole } from "@/hooks/useRole";
import { Card, Skeleton, Empty } from "antd";
import AdminValidation from "@/components/admin/sections/AdminValidation";

export default function DirectionCensurePage() {
  const { isDirectionCensure, loading } = useRole();

  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (!isDirectionCensure) {
    return (
      <Card>
        <Empty description="Accès réservé à la Direction de la Censure." />
      </Card>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-gray-900">Direction de la Censure</h1>
      <p className="mb-8 text-gray-600">Valider ou rejeter le contenu des spots publicitaires avant diffusion.</p>
      <AdminValidation />
    </div>
  );
}
