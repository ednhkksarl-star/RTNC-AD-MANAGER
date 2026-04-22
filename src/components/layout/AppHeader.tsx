"use client";

import { Layout, Select, Button, App } from "antd";
import { Menu, LogOut, User } from "lucide-react";
import { useChannel } from "@/hooks/useChannel";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Link from "next/link";

const { Header } = Layout;

export default function AppHeader({
  onToggleSidebar,
  collapsed,
}: {
  onToggleSidebar: () => void;
  collapsed: boolean;
}) {
  const { message } = App.useApp();
  const { channels, channelId, setChannelId, loading: channelsLoading } = useChannel();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const rawLabel = user?.email ?? (user?.id ? `ID: ${user.id.slice(0, 8)}` : null);
  const displayLabel = rawLabel ? (rawLabel.length > 28 ? `${rawLabel.slice(0, 25)}…` : rawLabel) : "Mon compte";

  const channelOptions = channels.map((c) => ({ value: c.id, label: c.name }));

  const handleSignOut = async () => {
    await signOut();
    message.success("Déconnexion réussie");
    router.push("/login");
    router.refresh();
  };

  return (
    <Header
      className="flex h-16 items-center justify-between border-b border-gray-200 px-4 shadow-sm"
      style={{ background: "#ffffff" }}
    >
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<Menu size={20} />}
          onClick={onToggleSidebar}
          className="!text-gray-700"
        />
        <Select
          id="header-channel-select"
          value={channelId}
          onChange={setChannelId}
          options={channelOptions}
          className="min-w-[220px]"
          placeholder={channelsLoading ? "Chargement…" : "Sélectionner une chaîne"}
          loading={channelsLoading}
          aria-label="Sélectionner une chaîne"
        />
      </div>
      <div className="flex items-center gap-2">
        <Link href="/parametres">
          <Button type="text" icon={<User size={18} />} className="!text-gray-700" title={user?.email ?? "Mon compte"}>
            {displayLabel}
          </Button>
        </Link>
        <Button
          type="text"
          icon={<LogOut size={18} />}
          className="!text-gray-700"
          onClick={handleSignOut}
        >
          Déconnexion
        </Button>
      </div>
    </Header>
  );
}
