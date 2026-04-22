"use client";

import { Card, Button, Empty } from "antd";
import Link from "next/link";
import { useCampaign } from "@/contexts/CampaignContext";
import { ShoppingCart } from "lucide-react";

export default function MaCampagnePage() {
  const { slots, removeSlot, totalEstimate } = useCampaign();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Ma Campagne</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Budget et sélection de créneaux</p>

      <div
        className="mb-6 rounded-xl border border-emerald-200/80 p-8"
        style={{ backgroundColor: "#f0fdf4" }}
      >
        <h2 className="mb-2 text-2xl font-bold text-gray-900">Budget estimé</h2>
        <p className="text-2xl font-semibold text-[#e63946]">
          {totalEstimate.toFixed(0)} $
        </p>
        <p className="mt-2 text-gray-600">
          Budget total estimé de votre sélection actuelle.
        </p>
      </div>

      <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        {slots.length === 0 ? (
          <Empty
            image={<ShoppingCart size={64} className="mx-auto text-gray-300" />}
            description={
              <span className="text-gray-600">
                Votre sélection est vide. Parcourez les chaînes et réservez des
                créneaux pour démarrer votre campagne.
              </span>
            }
          >
            <Link href="/campagne">
              <Button type="primary" size="large" className="mt-4">
                EXPLORER LES CHAÎNES
              </Button>
            </Link>
          </Empty>
        ) : (
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Ma sélection</h3>
            <ul className="space-y-2 text-gray-700">
              {slots.map((s) => (
                <li
                  key={s.slotId}
                  className="flex items-center justify-between rounded-lg bg-emerald-50/80 px-4 py-2"
                >
                  <span>
                    {s.channelName} ({s.channelType}) – {s.dateStr} à {s.hour}h00
                    – {s.basePrice} $
                  </span>
                  <Button
                    type="link"
                    danger
                    size="small"
                    onClick={() => removeSlot(s.slotId)}
                  >
                    Retirer
                  </Button>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-semibold text-gray-900">
              Total estimé: {totalEstimate.toFixed(0)} $
            </p>
            <Link href="/campagne">
              <Button type="primary" className="mt-4">
                Continuer la campagne
              </Button>
            </Link>
          </div>
        )}
      </Card>

      <p className="mt-6 text-sm text-gray-600">
        Suivi de mes dossiers : consultez vos réservations dans{" "}
        <Link href="/reservations" className="text-[#e63946] hover:underline">
          Historique
        </Link>
        .
      </p>
    </div>
  );
}
