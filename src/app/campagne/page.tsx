"use client";

import { Card, Steps, Button, Select, Empty, App } from "antd";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getChannels } from "@/app/actions";
import { useCampaign } from "@/contexts/CampaignContext";
import { useChannel } from "@/hooks/useChannel";
import MediaPlanner from "@/components/media-planner/MediaPlanner";
import type { Channel } from "@/types/supabase";

const STEPS = [
  { title: "Sélection", description: "Chaîne et Plan Média 30j" },
  { title: "Configuration", description: "Détails et validation" },
  { title: "Finalisation", description: "Soumission" },
];

export default function CampagnePage() {
  const { message } = App.useApp();
  const router = useRouter();
  const { channelId, setChannelId } = useChannel();
  const { slots, removeSlot, clearSlots, totalEstimate, addSlot } = useCampaign();
  const [step, setStep] = useState(0);
  const [channels, setChannels] = useState<Channel[]>([]);

  useEffect(() => {
    getChannels(false).then(setChannels);
  }, []);

  const handleBookingSuccess = (info: {
    slotId: string;
    channelId: string;
    channelName: string;
    channelType: "TV" | "Radio";
    startDatetime: string;
    basePrice: number;
    hour: number;
    dateStr: string;
  }) => {
    addSlot({
      slotId: info.slotId,
      channelId: info.channelId,
      channelName: info.channelName,
      channelType: info.channelType,
      startDatetime: info.startDatetime,
      basePrice: info.basePrice,
      hour: info.hour,
      dateStr: info.dateStr,
    });
  };

  const goToStep1 = () => setStep(0);
  const goToStep2 = () => {
    if (!channelId) {
      message.warning("Sélectionnez une chaîne");
      return;
    }
    setStep(1);
  };
  const goToStep3 = () => setStep(2);

  const handleSubmitCampaign = () => {
    message.success("Campagne soumise. En attente de validation/censure.");
    clearSlots();
    setStep(0);
    router.push("/reservations");
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Lancer une campagne</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Sélectionnez une chaîne, configurez et soumettez votre campagne.</p>

      <Card className="mb-6 border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <Steps current={step} items={STEPS} className="mb-6" />
      </Card>

      {step === 0 && (
        <div className="space-y-6">
          <Card title="Étape 1 : Sélection de la chaîne" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <p className="mb-4 text-gray-600">
              Choisissez une chaîne TV ou Radio, puis consultez son plan média
              30j. Cliquez sur les créneaux libres pour réserver (upload spot +
              validation/censure).
            </p>
            <Select
              value={channelId}
              onChange={setChannelId}
              placeholder="Sélectionner une chaîne"
              className="mb-6 min-w-[280px]"
              options={channels.map((c) => ({
                value: c.id,
                label: `${c.name} (${c.type})`,
              }))}
            />
            {channelId ? (
              <MediaPlanner onBookingSuccess={handleBookingSuccess} />
            ) : (
              <Empty description={<span className="text-gray-600">Sélectionnez une chaîne pour afficher le plan média.</span>} />
            )}
          </Card>

          <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
            <h3 className="mb-2 font-semibold text-gray-900">Ma sélection</h3>
            {slots.length === 0 ? (
              <p className="text-gray-500">Aucun créneau choisi.</p>
            ) : (
              <ul className="space-y-1 text-gray-700">
                {slots.map((s) => (
                  <li
                    key={s.slotId}
                    className="flex items-center justify-between"
                  >
                    <span>
                      {s.channelName} – {s.dateStr} à {s.hour}h00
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
            )}
            <p className="mt-2 font-semibold text-gray-900">
              Total estimé: {totalEstimate.toFixed(0)} $
            </p>
            <Button
              type="primary"
              size="large"
              className="mt-4"
              onClick={goToStep2}
              disabled={slots.length === 0}
            >
              Étape suivante : Configurer
            </Button>
          </Card>
        </div>
      )}

      {step === 1 && (
        <Card title="Étape 2 : Configuration" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
          <p className="mb-4 text-gray-600">
            Récapitulatif de votre sélection. Les spots seront soumis à la
            validation/censure après envoi.
          </p>
          <ul className="mb-6 space-y-2 text-gray-700">
            {slots.map((s) => (
              <li key={s.slotId}>
                {s.channelName} – {s.dateStr} à {s.hour}h00 – {s.basePrice} $
              </li>
            ))}
          </ul>
          <p className="mb-4 font-semibold text-gray-900">
            Total: {totalEstimate.toFixed(0)} $
          </p>
          <div className="flex gap-2">
            <Button onClick={goToStep1}>Retour</Button>
            <Button type="primary" onClick={goToStep3}>
              Finaliser
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Étape 3 : Finalisation" className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
          <p className="mb-4 text-gray-600">
            Votre campagne sera envoyée pour validation et censure du contenu.
          </p>
          <div className="flex gap-2">
            <Button onClick={() => setStep(1)}>Retour</Button>
            <Button type="primary" onClick={handleSubmitCampaign}>
              Soumettre la campagne
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
