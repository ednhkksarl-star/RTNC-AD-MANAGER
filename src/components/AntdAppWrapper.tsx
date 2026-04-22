"use client";

import { App, ConfigProvider } from "antd";
import { themeConfig } from "../../theme.config";

export default function AntdAppWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider theme={themeConfig}>
      <App>{children}</App>
    </ConfigProvider>
  );
}
