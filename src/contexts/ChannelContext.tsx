"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { getChannels } from "@/app/actions";
import type { Channel } from "@/types/supabase";

type ChannelContextType = {
  channels: Channel[];
  channelId: string | null;
  setChannelId: (id: string | null) => void;
  loading: boolean;
  refetchChannels: () => Promise<void>;
};

const ChannelContext = createContext<ChannelContextType | null>(null);

export function ChannelProvider({ children }: { children: ReactNode }) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelId, setChannelIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refetchChannels = useCallback(async () => {
    const list = await getChannels();
    setChannels(list);
  }, []);

  useEffect(() => {
    refetchChannels().finally(() => setLoading(false));
  }, [refetchChannels]);

  const setChannelId = useCallback((id: string | null) => setChannelIdState(id), []);

  return (
    <ChannelContext.Provider value={{ channels, channelId, setChannelId, loading, refetchChannels }}>
      {children}
    </ChannelContext.Provider>
  );
}

export function useChannelContext() {
  const ctx = useContext(ChannelContext);
  if (!ctx) throw new Error("useChannelContext must be used within ChannelProvider");
  return ctx;
}
