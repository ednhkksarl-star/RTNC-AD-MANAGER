"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

export type CampaignSlot = {
  slotId: string;
  channelId: string;
  channelName: string;
  channelType: "TV" | "Radio";
  startDatetime: string;
  basePrice: number;
  hour: number;
  dateStr: string;
};

type CampaignContextType = {
  slots: CampaignSlot[];
  addSlot: (slot: CampaignSlot) => void;
  removeSlot: (slotId: string) => void;
  clearSlots: () => void;
  totalEstimate: number;
};

const CampaignContext = createContext<CampaignContextType | null>(null);

export function CampaignProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState<CampaignSlot[]>([]);

  const addSlot = useCallback((slot: CampaignSlot) => {
    setSlots((prev) => {
      if (prev.some((s) => s.slotId === slot.slotId)) return prev;
      return [...prev, slot];
    });
  }, []);

  const removeSlot = useCallback((slotId: string) => {
    setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
  }, []);

  const clearSlots = useCallback(() => setSlots([]), []);

  const totalEstimate = slots.reduce((acc, s) => {
    const hourCoeff = s.hour >= 18 && s.hour <= 22 ? 1.5 : 1;
    return acc + s.basePrice * hourCoeff;
  }, 0);

  return (
    <CampaignContext.Provider
      value={{ slots, addSlot, removeSlot, clearSlots, totalEstimate }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaign() {
  const ctx = useContext(CampaignContext);
  if (!ctx) throw new Error("useCampaign must be used within CampaignProvider");
  return ctx;
}
