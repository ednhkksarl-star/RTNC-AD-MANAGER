import "@ant-design/v5-patch-for-react-19";
import "@/lib/suppress-antd-warning";
import Script from "next/script";
import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ChannelProvider } from "@/contexts/ChannelContext";
import AuthLayoutWrapper from "@/components/auth/AuthLayoutWrapper";
import { CampaignProvider } from "@/contexts/CampaignContext";
import AntdAppWrapper from "@/components/AntdAppWrapper";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RTNC Ad Manager - Régie Pub 2.0",
  description: "Plateforme SaaS de régie publicitaire RTNC",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} ${geistMono.variable} antialiased`}>
        <Script id="suppress-antd-warning" strategy="beforeInteractive" dangerouslySetInnerHTML={{
          __html: `(function(){var ow=console.warn,oe=console.error;function s(x){var t=String(x||"");return t.indexOf("antd: compatible")!==-1||t.indexOf("antd v5 support React")!==-1;}console.warn=function(){if(s(arguments[0])||(arguments[1]&&s(arguments[1])))return;return ow.apply(console,arguments);};console.error=function(){if(s(arguments[0])||(arguments[1]&&s(arguments[1])))return;return oe.apply(console,arguments);};})();`
        }} />
        <AntdAppWrapper>
          <ChannelProvider>
            <CampaignProvider>
              <AuthLayoutWrapper>{children}</AuthLayoutWrapper>
            </CampaignProvider>
          </ChannelProvider>
        </AntdAppWrapper>
      </body>
    </html>
  );
}
