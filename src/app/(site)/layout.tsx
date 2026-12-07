import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { readSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = readSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
