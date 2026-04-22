import type { ThemeConfig } from "antd";

/**
 * Thème Ant Design - RTNC Ad Manager
 * Primary: Rouge-corail (icône app) #e63946 / #f24e60
 */
export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: "#e63946",
    colorPrimaryHover: "#f24e60",
    colorPrimaryActive: "#c1121f",
    colorBgContainer: "#ffffff",
    colorBgElevated: "#ffffff",
    colorBgLayout: "#dcfce7",
    colorBorder: "#e8e8e8",
    colorBorderSecondary: "#f0f0f0",
    colorText: "rgba(0, 0, 0, 0.88)",
    colorTextSecondary: "rgba(0, 0, 0, 0.65)",
    colorTextTertiary: "rgba(0, 0, 0, 0.45)",
    borderRadius: 6,
    fontFamily: "var(--font-sans), system-ui, sans-serif",
  },
  components: {
    Layout: {
      headerBg: "#dcfce7",
      siderBg: "#dcfce7",
      bodyBg: "#dcfce7",
      triggerBg: "#fafafa",
      triggerColor: "rgba(0, 0, 0, 0.65)",
    },
    Menu: {
      darkItemBg: "transparent",
      darkSubMenuItemBg: "transparent",
      darkItemSelectedBg: "rgba(230, 57, 70, 0.1)",
      darkItemSelectedColor: "#e63946",
      darkItemHoverColor: "rgba(0, 0, 0, 0.88)",
      itemColor: "rgba(0, 0, 0, 0.75)",
    },
    Table: {
      headerBg: "#fafafa",
      headerColor: "rgba(0, 0, 0, 0.88)",
    },
    Card: {
      colorBgContainer: "#ffffff",
      colorTextHeading: "rgba(0, 0, 0, 0.88)",
    },
    Select: {
      colorBgContainer: "#ffffff",
      colorBorder: "#d9d9d9",
    },
    Input: {
      colorBgContainer: "#ffffff",
      activeBorderColor: "#e63946",
      colorText: "rgba(0, 0, 0, 0.88)",
      colorTextPlaceholder: "rgba(0, 0, 0, 0.45)",
    },
    Drawer: {
      colorBgElevated: "#ffffff",
      colorText: "rgba(0, 0, 0, 0.88)",
      colorTextHeading: "rgba(0, 0, 0, 0.88)",
    },
    Form: {
      labelColor: "rgba(0, 0, 0, 0.88)",
    },
    Alert: {
      colorText: "rgba(0, 0, 0, 0.88)",
      colorTextHeading: "rgba(0, 0, 0, 0.88)",
    },
    Tabs: {
      itemColor: "rgba(0, 0, 0, 0.65)",
      itemSelectedColor: "#e63946",
      itemHoverColor: "rgba(0, 0, 0, 0.88)",
    },
    Upload: {
      colorText: "rgba(0, 0, 0, 0.88)",
    },
  },
  algorithm: undefined,
};
