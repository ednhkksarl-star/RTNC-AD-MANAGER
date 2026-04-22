"use client";

import { usePathname } from "next/navigation";
import { Skeleton, Card, Empty } from "antd";
import { useAuth } from "@/hooks/useAuth";
import { getProfile } from "@/app/actions";
import { useEffect, useState } from "react";
import AdminNav from "./AdminNav";
import { AdminContextProvider } from "@/contexts/AdminContext";

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [roleOk, setRoleOk] = useState<boolean | null>(null);
  const [adminContext, setAdminContext] = useState<{ isChannelAdmin: boolean; channelId: string | null } | null>(null);

  useEffect(() => {
    if (!user) {
      setRoleOk(false);
      setAdminContext(null);
      return;
    }
    getProfile(user.id).then((profile) => {
      const ok = profile?.role === "admin" || profile?.role === "validator";
      setRoleOk(ok);
      const p = profile as { role?: string; channel_id?: string | null } | null;
      const isChannelAdmin = p?.role === "admin" && !!p?.channel_id;
      setAdminContext({
        isChannelAdmin: !!isChannelAdmin,
        channelId: (p?.channel_id as string) ?? null,
      });
    });
  }, [user?.id]);

  if (roleOk === null) {
    return (
      <div className="p-6">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (roleOk === false) {
    return (
      <div className="p-6">
        <Card>
          <Empty description="Accès réservé aux administrateurs et validateurs." />
        </Card>
      </div>
    );
  }

  const superAdminOnlyPaths = ["/admin/annonceurs", "/admin/roles", "/admin/directions", "/admin/departements", "/admin/services"];
  const isChannelAdmin = adminContext?.isChannelAdmin ?? false;
  const isForbiddenPath = superAdminOnlyPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const showForbidden = isChannelAdmin && isForbiddenPath;

  return (
    <AdminContextProvider value={adminContext ?? { isChannelAdmin: false, channelId: null }}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-6 sm:p-6">
        <aside className="shrink-0 rounded-lg border border-emerald-200/60 bg-[#f0fdf4] p-2 sm:w-56">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-600">
            Administration
          </p>
          <AdminNav />
        </aside>
        <main className="min-w-0 flex-1 overflow-x-auto">
          {showForbidden ? (
            <Card>
              <Empty description="Accès réservé au super administrateur." />
            </Card>
          ) : (
            children
          )}
        </main>
      </div>
    </AdminContextProvider>
  );
}
