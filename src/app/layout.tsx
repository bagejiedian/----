import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/site/theme-script";
import { readSettings } from "@/lib/settings";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = readSettings();
  const baseUrl = process.env.SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.site_name} - ${settings.site_tagline}`,
      template: `%s - ${settings.site_name}`,
    },
    description: settings.site_description,
    keywords: settings.site_keywords.split(/[,，]/).map((item) => item.trim()),
    authors: [{ name: settings.author_name }],
    icons: { icon: "/favicon.svg" },
    openGraph: {
      type: "website",
      locale: "zh_CN",
      siteName: settings.site_name,
      title: `${settings.site_name} - ${settings.site_tagline}`,
      description: settings.site_description,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-page text-ink antialiased">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
