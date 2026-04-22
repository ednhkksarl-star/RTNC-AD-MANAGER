"use client";

import { usePathname } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";

const noLayoutPaths = ["/", "/login", "/register"];

export default function AuthLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const useMainLayout = !noLayoutPaths.includes(pathname);

  if (!useMainLayout) {
    return <>{children}</>;
  }

  return <MainLayout>{children}</MainLayout>;
}
