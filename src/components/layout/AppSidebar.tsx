"use client";

import { Layout, App } from "antd";
import {
  LayoutDashboard,
  CalendarDays,
  FileVideo,
  Settings,
  Shield,
  Tv,
  MapPin,
  Rocket,
  CalendarCheck,
  History,
  MessageCircle,
  Bell,
  LogOut,
  Megaphone,
  BarChart3,
  Eye,
  Wallet,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";

const { Sider } = Layout;

type NavItem = { key: string; icon: typeof LayoutDashboard; label: string; href: string; badge?: string };

export default function AppSidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();
  const { message } = App.useApp();
  const {
    isAdmin,
    isValidator,
    isAnnonceur,
    isDirectionProgrammes,
    isDirectionCommerciale,
    isDirectionCensure,
    isDirectionFinance,
  } = useRole();

  const baseSections: { title: string; items: NavItem[]; roles?: string[] }[] = [
    { title: "", items: [{ key: "/dashboard", icon: LayoutDashboard, label: "Tableau de bord", href: "/dashboard" }] },
    {
      title: "GESTION DES MÉDIAS",
      items: [
        { key: "/catalogue", icon: Tv, label: "Catalogue chaînes", href: "/catalogue" },
        { key: "/plan-media", icon: CalendarDays, label: "Plan Média 30j", href: "/plan-media" },
        { key: "/suivi", icon: FileVideo, label: "Suivi général", href: "/suivi" },
        { key: "/carte", icon: MapPin, label: "Carte interactive", href: "/carte" },
      ],
    },
    {
      title: "STRATÉGIE & VENTES",
      items: [
        { key: "/campagne", icon: Rocket, label: "Lancer campagne", href: "/campagne" },
        { key: "/prise-rdv", icon: CalendarCheck, label: "Prise de RDV", href: "/prise-rdv", badge: "Pro" },
        { key: "/ma-campagne", icon: FileVideo, label: "Ma Campagne", href: "/ma-campagne" },
        { key: "/reservations", icon: History, label: "Historique", href: "/reservations" },
      ],
    },
    {
      title: "INTERFACES DÉDIÉES",
      items: [
        { key: "/annonceur", icon: Megaphone, label: "Espace Annonceur", href: "/annonceur" },
        { key: "/direction-programmes", icon: Calendar, label: "Direction Programmes", href: "/direction-programmes" },
        { key: "/direction-commerciale", icon: BarChart3, label: "Direction Commerciale", href: "/direction-commerciale" },
        { key: "/direction-censure", icon: Eye, label: "Direction Censure", href: "/direction-censure" },
        { key: "/direction-finance", icon: Wallet, label: "Direction Finance", href: "/direction-finance" },
      ],
      roles: ["advertiser", "direction_programmes", "direction_commerciale", "direction_censure", "direction_finance"],
    },
    {
      title: "COMMUNICATION",
      items: [
        { key: "/support", icon: MessageCircle, label: "Contacter le support", href: "/support" },
        { key: "/notifications", icon: Bell, label: "Notifications", href: "/notifications" },
      ],
    },
    {
      title: "ADMINISTRATION",
      items: [
        { key: "/admin", icon: Shield, label: "Admin", href: "/admin" },
        { key: "/parametres", icon: Settings, label: "Paramètres", href: "/parametres" },
    ],
    },
  ];

  const navSections = baseSections
    .map((section) => {
      if (section.title === "ADMINISTRATION") {
        const items = isAdmin || isValidator ? section.items : section.items.filter((i) => i.key !== "/admin");
        return { ...section, items };
      }
      if (section.title === "INTERFACES DÉDIÉES") {
        const items = section.items.filter((item) => {
          if (item.key === "/annonceur") return isAnnonceur;
          if (item.key === "/direction-programmes") return isDirectionProgrammes;
          if (item.key === "/direction-commerciale") return isDirectionCommerciale;
          if (item.key === "/direction-censure") return isDirectionCensure;
          if (item.key === "/direction-finance") return isDirectionFinance;
          return false;
        });
        return items.length > 0 ? { ...section, items } : null;
      }
      return section;
    })
    .filter((s): s is typeof baseSections[0] => s !== null && s.items.length > 0);

  const handleSignOut = async () => {
    await signOut();
    message.success("Déconnexion réussie");
    router.push("/login");
    router.refresh();
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={260}
      collapsedWidth={80}
      className="!fixed !left-0 !top-0 !z-20 border-r border-gray-200"
      style={{
        background: "#dcfce7",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      <div
        className="flex h-full flex-col"
        style={{ minHeight: 0, overflow: "hidden" }}
      >
        <div
          className="flex h-16 shrink-0 items-center justify-center border-b border-gray-200 px-3"
          style={{ background: "var(--sidebar-header)" }}
        >
        {!collapsed ? (
          <div className="relative h-11 w-[120px]">
            <Image
              src="/Logo-Rtnc.png"
              alt="RTNC Ad Manager"
              fill
              className="object-contain object-center brightness-0 invert"
              priority
              sizes="120px"
            />
          </div>
        ) : (
          <div className="relative h-9 w-9">
            <Image
              src="/Logo-Rtnc.png"
              alt="RTNC"
              fill
              className="object-contain object-center brightness-0 invert"
              priority
              sizes="36px"
            />
          </div>
        )}
      </div>
        <nav
          className="min-h-0 flex-1 space-y-6 overflow-y-auto overflow-x-hidden px-3 py-4"
          style={{ overscrollBehavior: "contain" }}
        >
        {navSections.map((section) => (
          <div key={section.title || "dash"}>
            {!collapsed && section.title && (
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-600">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.key ||
                  (item.key !== "/dashboard" && pathname.startsWith(item.key));
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        isActive
                          ? "bg-[#e63946]/10 text-[#e63946]"
                          : "text-gray-800 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isActive ? "bg-[#e63946]/20" : "bg-gray-200"
                          }`}
                        >
                          <Icon
                            size={18}
                            strokeWidth={2.5}
                            className={
                              isActive ? "text-[#e63946]" : "text-gray-800"
                            }
                          />
                        </span>
                        {!collapsed && (
                          <span className="flex flex-1 items-center gap-2 font-medium">
                            {item.label}
                            {item.badge && (
                              <span className="rounded bg-[#8a2be2] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {item.badge}
                              </span>
                            )}
                          </span>
                        )}
                      </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        </nav>
        <div className="mt-auto shrink-0 border-t border-gray-200 bg-gray-50 p-3">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#dc3545] transition-colors hover:bg-red-50"
        >
          <LogOut size={18} />
          {!collapsed && <span className="font-medium">Déconnexion</span>}
        </button>
        </div>
      </div>
    </Sider>
  );
}
