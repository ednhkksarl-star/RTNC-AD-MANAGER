"use client";

import { Menu } from "antd";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Megaphone,
  Tv,
  Calendar,
  Shield,
  Building2,
  Layers,
  Briefcase,
  FileCheck,
} from "lucide-react";
import { useAdminContext } from "@/contexts/AdminContext";

const allItems = [
  { key: "/admin", icon: LayoutDashboard, label: "Tableau de bord" },
  { key: "/admin/utilisateurs", icon: Users, label: "Utilisateurs" },
  { key: "/admin/annonceurs", icon: Megaphone, label: "Annonceurs" },
  { key: "/admin/chaines", icon: Tv, label: "Chaînes" },
  { key: "/admin/programmes", icon: Calendar, label: "Programmes" },
  { key: "/admin/roles", icon: Shield, label: "Rôles" },
  { key: "/admin/directions", icon: Building2, label: "Directions" },
  { key: "/admin/departements", icon: Layers, label: "Départements" },
  { key: "/admin/services", icon: Briefcase, label: "Services" },
  { key: "/admin/validation", icon: FileCheck, label: "Validation réservations" },
];

/** Clés visibles uniquement pour le super admin (pas pour l'admin d'une chaîne) */
const superAdminOnlyKeys = ["/admin/annonceurs", "/admin/roles", "/admin/directions", "/admin/departements", "/admin/services"];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const adminContext = useAdminContext();
  const isChannelAdmin = adminContext?.isChannelAdmin ?? false;
  const items = isChannelAdmin ? allItems.filter((it) => !superAdminOnlyKeys.includes(it.key)) : allItems;

  const menuItems = items.map(({ key, icon: Icon, label }) => ({
    key,
    icon: <Icon size={16} />,
    label,
  }));

  return (
    <Menu
      mode="inline"
      selectedKeys={[pathname]}
      items={menuItems}
      onClick={({ key }) => router.push(key)}
      className="!border-0 !bg-transparent"
      style={{ minWidth: "min(220px, 100%)" }}
    />
  );
}
