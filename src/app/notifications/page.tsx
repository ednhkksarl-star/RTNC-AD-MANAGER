"use client";

import { Card, List, Empty } from "antd";
import { Bell } from "lucide-react";

export default function NotificationsPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Notifications</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Alertes et actualités</p>
      <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <Empty
          image={<Bell size={64} className="mx-auto text-gray-300" />}
          description={
            <span className="text-gray-600">
              Aucune notification pour le moment.
            </span>
          }
        />
      </Card>
    </div>
  );
}
