"use client";

import { Layout, ConfigProvider } from "antd";
import { useState } from "react";
import { themeConfig } from "../../../theme.config";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";

const { Content } = Layout;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <ConfigProvider theme={themeConfig}>
      <Layout className="min-h-screen">
        <AppSidebar collapsed={collapsed} />
        <Layout
          className="min-h-screen"
          style={{ marginLeft: collapsed ? 80 : 260 }}
        >
          <AppHeader onToggleSidebar={() => setCollapsed(!collapsed)} collapsed={collapsed} />
          <Content className="m-4 min-h-[calc(100vh-8rem)] overflow-y-auto rounded-lg p-6" style={{ background: "#dcfce7" }}>
            {children}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
