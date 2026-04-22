"use client";

import { Card, Row, Col } from "antd";
import Link from "next/link";
import {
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

const allSections = [
  { href: "/admin/utilisateurs", icon: Users, label: "Utilisateurs", desc: "Gérer tous les profils" },
  { href: "/admin/annonceurs", icon: Megaphone, label: "Annonceurs", desc: "Profils annonceurs" },
  { href: "/admin/chaines", icon: Tv, label: "Chaînes", desc: "TV et Radio RTNC" },
  { href: "/admin/programmes", icon: Calendar, label: "Programmes", desc: "Grille des programmes" },
  { href: "/admin/roles", icon: Shield, label: "Rôles", desc: "Rôles et permissions" },
  { href: "/admin/directions", icon: Building2, label: "Directions", desc: "Directions RTNC" },
  { href: "/admin/departements", icon: Layers, label: "Départements", desc: "Départements" },
  { href: "/admin/services", icon: Briefcase, label: "Services", desc: "Services" },
  { href: "/admin/validation", icon: FileCheck, label: "Validation", desc: "Réservations en attente" },
];

const superAdminOnlyHrefs = ["/admin/annonceurs", "/admin/roles", "/admin/directions", "/admin/departements", "/admin/services"];

export default function AdminPage() {
  const adminContext = useAdminContext();
  const sections = adminContext?.isChannelAdmin
    ? allSections.filter((s) => !superAdminOnlyHrefs.includes(s.href))
    : allSections;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Tableau de bord admin</h1>
      <p className="mb-6 text-gray-600">
        Sélectionnez une section dans le menu à gauche ou cliquez sur une carte ci-dessous.
      </p>
      <Row gutter={[16, 16]}>
        {sections.map(({ href, icon: Icon, label, desc }) => (
          <Col key={href} xs={24} sm={12} lg={8}>
            <Link href={href}>
              <Card
                hoverable
                className="border-emerald-200/80 [&_.ant-card-body]:bg-[#f0fdf4]"
                styles={{ body: { display: "flex", alignItems: "center", gap: 16 } }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/20">
                  <Icon size={24} className="text-emerald-700" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
}
