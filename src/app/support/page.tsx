"use client";

import { Card } from "antd";
import { MessageCircle, Phone } from "lucide-react";

const WHATSAPP_NUMBER = "+243859114113";

export default function SupportPage() {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}`;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Contacter le support</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Assistance et accompagnement</p>

      <Card className="max-w-xl border-emerald-200/80 [&_.ant-card-body]:p-0">
        <div className="overflow-hidden rounded-lg">
          <div
            className="relative px-6 py-8"
            style={{ background: "#2c3e50" }}
          >
            <div className="absolute right-4 top-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366]">
              <MessageCircle size={32} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-white">Support RTNC</h2>
            <p className="text-white/80">Expertise & Régie Pub 360°</p>
          </div>
          <div className="bg-[#f0fdf4] px-6 py-6">
            <div className="mb-4 flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              DISPONIBLE MAINTENANT
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">
              Bonjour ! Besoin d&apos;aide ?
            </h3>
            <p className="mb-6 text-gray-600">
              Une question sur votre devis ? Besoin d&apos;ajuster votre
              stratégie publicitaire ? Nos experts vous répondent directement
              sur WhatsApp.
            </p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold text-white transition-colors hover:opacity-90"
                style={{ background: "#25D366" }}
              >
                <MessageCircle size={20} />
                DÉMARRER LA DISCUSSION
              </button>
            </a>
            <p className="mt-4 text-center text-sm text-gray-600">
              Ou contactez-nous par téléphone :{" "}
              <a
                href={`tel:${WHATSAPP_NUMBER}`}
                className="font-medium text-[#e63946] hover:underline"
              >
                {WHATSAPP_NUMBER}
              </a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
