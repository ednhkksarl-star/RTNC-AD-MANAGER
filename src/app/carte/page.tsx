"use client";

import { Card, Skeleton, Empty } from "antd";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { getChannels } from "@/app/actions";
import type { Channel } from "@/types/supabase";

const MapComponent = dynamic(
  () => import("@/components/map/ChannelsMap"),
  {
    ssr: false,
    loading: () => <Skeleton active className="h-[500px]" />,
  }
);

export default function CartePage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChannels(false)
      .then(setChannels)
      .finally(() => setLoading(false));
  }, []);

  const channelsWithCoords = channels.filter(
    (c): c is Channel & { latitude: number; longitude: number } =>
      c.latitude != null && c.longitude != null
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Carte interactive</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">
        Visualisez les adresses physiques des chaînes TV et Radio.
      </p>
      {loading ? (
        <Skeleton active className="h-[500px]" />
      ) : channelsWithCoords.length === 0 ? (
        <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
          <Empty
            description={<span className="text-gray-600">Aucune chaîne avec des coordonnées GPS. Ajoutez les adresses et coordonnées des chaînes dans l&apos;Admin pour les afficher sur la carte.</span>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      ) : (
        <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
          <MapComponent channels={channelsWithCoords} />
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-[#e63946]" />
              Chaîne TV
            </span>
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-[#28a745]" />
              Radio
            </span>
          </div>
        </Card>
      )}
    </div>
  );
}
