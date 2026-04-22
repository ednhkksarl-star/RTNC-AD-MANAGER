"use client";

import { Card, Skeleton, Empty, Button } from "antd";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Tv, Radio } from "lucide-react";
import Link from "next/link";
import { getChannelById } from "@/app/actions";
import type { Channel } from "@/types/supabase";
import { useChannel } from "@/hooks/useChannel";
import MediaPlanner from "@/components/media-planner/MediaPlanner";

export default function ChannelProfilePage() {
  const params = useParams();
  const router = useRouter();
  const channelId = params.id as string;
  const { setChannelId } = useChannel();
  const [channel, setChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!channelId) return;
    getChannelById(channelId)
      .then((ch) => {
        setChannel(ch);
        if (ch) setChannelId(ch.id);
      })
      .finally(() => setLoading(false));
  }, [channelId, setChannelId]);

  if (loading) {
    return (
      <div>
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (!channel) {
    return (
      <div>
        <Empty description="Chaîne introuvable.">
          <Link href="/catalogue">
            <Button type="primary">Retour au catalogue</Button>
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/catalogue"
          className="flex items-center gap-2 text-white/75 transition-colors hover:text-[#e63946]"
        >
          <ArrowLeft size={18} />
          Retour au catalogue
        </Link>
        <Link href="/campagne">
          <Button type="primary" size="large">
            Lancer une campagne sur cette chaîne
          </Button>
        </Link>
      </div>

      <Card>
        <div className="flex flex-wrap items-start gap-6">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#e63946]/20"
            style={{ color: "#e63946" }}
          >
            {channel.type === "TV" ? (
              <Tv size={40} />
            ) : (
              <Radio size={40} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="mb-2 text-2xl font-bold text-white">{channel.name}</h1>
            <span
              className={`inline-block rounded px-2 py-1 text-sm font-medium ${
                channel.type === "TV"
                  ? "bg-blue-500/20 text-blue-300"
                  : "bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {channel.type}
            </span>
            {channel.location && (
              <p className="mt-2 text-white/65">
                <strong>Localisation:</strong> {channel.location}
              </p>
            )}
            {channel.address && (
              <p className="mt-1 text-white/65">
                <strong>Adresse:</strong> {channel.address}
              </p>
            )}
          </div>
        </div>
      </Card>

      <Card title="Plan Média 30 jours" className="mt-6">
        <p className="mb-4 text-white/65">
          Consultez les créneaux disponibles, libres, vendus ou en attente de
          validation pour les 30 prochains jours.
        </p>
        <MediaPlanner />
      </Card>
    </div>
  );
}
