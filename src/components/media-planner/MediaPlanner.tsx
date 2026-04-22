"use client";

import { Card, Select, DatePicker, Table, Button, Skeleton, Empty, App, Modal, Dropdown } from "antd";
import { useMemo, useState, useCallback, useEffect } from "react";
import dayjs, { type Dayjs } from "dayjs";
import SlotCell from "./SlotCell";
import BookingDrawer from "./BookingDrawer";
import SlotTimeRulesManager from "./SlotTimeRulesManager";
import { useChannel } from "@/hooks/useChannel";
import {
  getAdSlotsForPlanner,
  generateSlotsForChannel,
  createBooking,
  getCanManageSlotStatus,
  updateSlotStatus,
  createSlotTimeRule,
  deleteSlotTimeRule,
  type SlotTimeRule,
} from "@/app/actions";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase/client";
import { getHourCoefficient } from "@/lib/constants";
import type { SlotStatus } from "@/types/supabase";
import type { AdSlot } from "@/types/supabase";

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6);

type SlotCellData = {
  key: string;
  date: string;
  hour: number;
  status: SlotStatus | "pending_validation" | "locked_emission";
  slotId: string;
  basePrice: number;
  startDatetime: string;
};

type OnBookingSuccessInfo = {
  slotId: string;
  channelId: string;
  channelName: string;
  channelType: "TV" | "Radio";
  startDatetime: string;
  basePrice: number;
  hour: number;
  dateStr: string;
};

type MediaPlannerProps = {
  onBookingSuccess?: (info: OnBookingSuccessInfo) => void;
};

export default function MediaPlanner({ onBookingSuccess }: MediaPlannerProps = {}) {
  const { message } = App.useApp();
  const { channelId, channels } = useChannel();
  const { user } = useAuth();
  const [startDate, setStartDate] = useState<Dayjs>(() => dayjs().startOf("day"));
  const [filterProgram, setFilterProgram] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{
    slotId: string;
    label: string;
    basePrice: number;
    startDatetime: string;
    hour: number;
  } | null>(null);
  const [slotsData, setSlotsData] = useState<{
    slots: AdSlot[];
    bookings: { slot_id: string; status: string }[];
    rules: SlotTimeRule[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [canManageSlotStatus, setCanManageSlotStatus] = useState(false);

  const startStr = startDate.format("YYYY-MM-DD");
  const endDate = startDate.add(29, "day");
  const endStr = endDate.format("YYYY-MM-DD") + "T23:59:59.000Z";

  const loadSlots = useCallback(async () => {
    if (!channelId) {
      setSlotsData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getAdSlotsForPlanner(channelId, startStr + "T00:00:00.000Z", endStr);
      setSlotsData({ slots: data.slots, bookings: data.bookings, rules: data.rules ?? [] });
    } catch (e) {
      message.error("Impossible de charger les créneaux");
      setSlotsData(null);
    } finally {
      setLoading(false);
    }
  }, [channelId, startStr, endStr]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  useEffect(() => {
    getCanManageSlotStatus().then(setCanManageSlotStatus);
  }, []);

  const handleGenerateSlots = async () => {
    if (!channelId) return;
    setGenerating(true);
    try {
      const { generated } = await generateSlotsForChannel(channelId, startStr + "T00:00:00.000Z", 30);
      message.success(`${generated} créneaux générés`);
      await loadSlots();
    } catch (e) {
      message.error("Erreur lors de la génération");
    } finally {
      setGenerating(false);
    }
  };

  const slotsByDate = useMemo(() => {
    if (!slotsData) return new Map<string, SlotCellData[]>();
    const { slots, bookings, rules } = slotsData;
    const bookingBySlot = new Map(bookings.map((b) => [b.slot_id, b.status]));
    const map = new Map<string, SlotCellData[]>();

    const ruleFor = (dayOfWeek: number, hour: number, minute: number): SlotTimeRule | undefined => {
      const slotMinutes = hour * 60 + minute;
      return rules.find((r) => {
        if (r.day_of_week !== dayOfWeek) return false;
        const [sh, sm] = r.start_time.split(":").map(Number);
        const [eh, em] = r.end_time.split(":").map(Number);
        const startMin = sh * 60 + (sm || 0);
        const endMin = eh * 60 + (em || 0);
        return slotMinutes >= startMin && slotMinutes <= endMin;
      });
    };

    slots.forEach((slot) => {
      const dt = new Date(slot.start_datetime);
      const dateStr = dt.toISOString().slice(0, 10);
      const hour = dt.getUTCHours();
      const minute = dt.getUTCMinutes();
      const dayOfWeek = dt.getUTCDay();
      let status: SlotStatus | "pending_validation" | "locked_emission" = slot.status;
      const bookingStatus = bookingBySlot.get(slot.id);
      if (bookingStatus === "pending_validation") status = "pending_validation";
      else {
        const rule = ruleFor(dayOfWeek, hour, minute);
        if (rule) status = rule.status as SlotStatus | "locked_emission";
      }

      if (!map.has(dateStr)) map.set(dateStr, []);
      map.get(dateStr)!.push({
        key: slot.id,
        date: dateStr,
        hour,
        status,
        slotId: slot.id,
        basePrice: Number(slot.base_price),
        startDatetime: slot.start_datetime,
      });
    });

    return map;
  }, [slotsData]);

  const handleSetSlotStatus = useCallback(
    async (slotId: string, status: "available" | "locked") => {
      const { ok, error } = await updateSlotStatus(slotId, status);
      if (ok) {
        message.success(status === "available" ? "Créneau marqué Libre." : "Créneau marqué Non disponible.");
        loadSlots();
      } else {
        message.error(error ?? "Impossible de modifier le statut.");
      }
    },
    [loadSlots]
  );

  const columns = useMemo(() => {
    const dateColumns = Array.from({ length: 30 }, (_, i) => {
      const date = startDate.add(i, "day");
      const dateStr = date.format("YYYY-MM-DD");
      const daySlots = slotsByDate.get(dateStr) ?? [];

      return {
        title: date.format("DD/MM"),
        key: dateStr,
        width: 64,
        align: "center" as const,
        render: (_: unknown, row: { hour: number }) => {
          const slot = daySlots.find((s) => s.hour === row.hour);
          if (!slot) return <SlotCell status="locked_emission" disabled />;
          const cell = (
            <SlotCell
              status={slot.status}
              onClick={() => {
                if (slot.status === "available") {
                  setSelectedSlot({
                    slotId: slot.slotId,
                    label: `${date.format("DD/MM")} à ${slot.hour}h00 - ${slot.basePrice}$`,
                    basePrice: slot.basePrice,
                    startDatetime: slot.startDatetime,
                    hour: slot.hour,
                  });
                  setDrawerOpen(true);
                }
              }}
              disabled={slot.status !== "available"}
            />
          );
          if (canManageSlotStatus && (slot.status === "available" || slot.status === "locked")) {
            return (
              <Dropdown
                trigger={["contextMenu"]}
                menu={{
                  items: [
                    {
                      key: "available",
                      label: "Marquer Libre",
                      disabled: slot.status === "available",
                      onClick: () => handleSetSlotStatus(slot.slotId, "available"),
                    },
                    {
                      key: "locked",
                      label: "Marquer Non disponible",
                      disabled: slot.status === "locked",
                      onClick: () => handleSetSlotStatus(slot.slotId, "locked"),
                    },
                  ],
                }}
              >
                <span style={{ display: "block" }}>{cell}</span>
              </Dropdown>
            );
          }
          return cell;
        },
      };
    });

    return [
      {
        title: "Horaire",
        dataIndex: "hour",
        key: "hour",
        width: 80,
        fixed: "left" as const,
        render: (h: number) => `${h}h00`,
      },
      ...dateColumns,
    ];
  }, [startDate, slotsByDate, canManageSlotStatus, handleSetSlotStatus]);

  const dataSource = useMemo(() => HOURS.map((hour) => ({ key: `h-${hour}`, hour })), []);

  const handleReserve = useCallback(
    async (payload: { slotId: string; durationSec: number; file?: File }) => {
      if (!user) {
        message.error("Connectez-vous pour réserver");
        return;
      }
      let mediaUrl: string | null = null;
      const supabase = createClient();

      if (payload.file) {
        const ext = payload.file.name.split(".").pop() || "mp4";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("spots").upload(path, payload.file, {
          upsert: false,
        });
        if (uploadError) {
          message.error("Erreur upload: " + uploadError.message);
          return;
        }
        const { data: urlData } = supabase.storage.from("spots").getPublicUrl(path);
        mediaUrl = urlData.publicUrl;
      }

      const hour = selectedSlot?.hour ?? 12;
      const coeff = getHourCoefficient(hour);
      const basePrice = selectedSlot?.basePrice ?? 100;

      try {
        await createBooking({
          userId: user.id,
          slotId: payload.slotId,
          durationSec: payload.durationSec,
          mediaUrl,
          basePrice,
          hourCoefficient: coeff,
        });
        message.success("Réservation enregistrée. En attente de validation.");
        if (selectedSlot && onBookingSuccess) {
          const ch = channels.find((c) => c.id === channelId);
          const dt = new Date(selectedSlot.startDatetime);
          onBookingSuccess({
          slotId: payload.slotId,
          channelId: channelId!,
          channelName: ch?.name ?? "",
          channelType: (ch?.type ?? "TV") as "TV" | "Radio",
          startDatetime: selectedSlot.startDatetime,
          basePrice: selectedSlot.basePrice,
          hour: selectedSlot.hour,
          dateStr: dt.toISOString().slice(0, 10),
          });
        }
        await loadSlots();
      } catch (e) {
        message.error("Erreur lors de la réservation");
        throw e;
      }
    },
    [user, selectedSlot, loadSlots, channelId, channels, onBookingSuccess]
  );

  if (!channelId) {
    return (
      <Card>
        <Empty
          description="Sélectionnez une chaîne dans le header pour afficher le plan média."
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {canManageSlotStatus && (
        <SlotTimeRulesManager
          channelId={channelId}
          rules={slotsData?.rules ?? []}
          onRefresh={loadSlots}
        />
      )}
      <Card className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <label htmlFor="plan-media-start-date" className="text-gray-700">
            Début du plan:
          </label>
          <DatePicker
            id="plan-media-start-date"
            value={startDate}
            onChange={(d) => d && setStartDate(d.startOf("day"))}
            allowClear={false}
            aria-label="Date de début du plan média"
          />
          <label htmlFor="plan-media-filter-program" className="text-gray-700">
            Filtrer par émission:
          </label>
          <Select
            id="plan-media-filter-program"
            placeholder="Toutes"
            allowClear
            className="min-w-[180px]"
            options={[
              { value: "journal", label: "Journal" },
              { value: "sport", label: "Sport" },
              { value: "culture", label: "Culture" },
            ]}
            value={filterProgram}
            onChange={setFilterProgram}
            aria-label="Filtrer par émission"
          />
          {slotsData && slotsData.slots.length === 0 && (
            <Button type="primary" loading={generating} onClick={handleGenerateSlots}>
              Générer les créneaux (30 jours)
            </Button>
          )}
        </div>

        {loading ? (
          <Skeleton active paragraph={{ rows: 12 }} />
        ) : slotsData && slotsData.slots.length === 0 ? (
          <Empty
            description={<span className="text-gray-600">Aucun créneau pour cette période. Cliquez sur « Générer les créneaux ».</span>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={dataSource}
              pagination={false}
              scroll={{ x: "max-content" }}
              size="small"
              rowClassName="media-planner-row"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-6 text-xs text-gray-600">
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-emerald-500/50 bg-emerald-600/40" /> Libre
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-red-500/50 bg-red-600/40" /> Vendu
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-violet-500/50 bg-violet-600/40" /> En attente
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-gray-500/50 bg-gray-600/40" /> Non disponible
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-gray-600/50 bg-gray-700/50" /> Émission État
          </span>
        </div>
      </Card>

      <BookingDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedSlot(null);
        }}
        slotLabel={selectedSlot?.label ?? ""}
        slotId={selectedSlot?.slotId ?? null}
        basePrice={selectedSlot?.basePrice ?? 0}
        hourCoefficient={selectedSlot ? getHourCoefficient(selectedSlot.hour) : 1}
        onReserve={handleReserve}
      />
    </div>
  );
}
