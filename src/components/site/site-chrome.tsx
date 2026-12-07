import Link from "next/link";
import {
  IconBookOpen,
  IconGithub,
  IconMail,
  IconShield,
} from "@/components/icons";
import { MobileNav } from "@/components/site/mobile-nav";
import { SearchForm } from "@/components/site/search-form";
import { SiteNav } from "@/components/site/site-nav";
import { ThemeToggle } from "@/components/site/theme-toggle";
import type { SiteSettings } from "@/lib/types";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-4 px-4 lg:gap-6 lg:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white shadow-[0_8px_18px_-8px_rgba(37,99,235,0.9)]">
            <IconBookOpen className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-bold tracking-tight text-ink">
              {settings.site_name}
            </span>
            <span className="hidden text-[11px] text-muted sm:block">
              {settings.site_tagline}
            </span>
          </span>
        </Link>

        <SiteNav />

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden w-56 md:block">
            <SearchForm compact />
          </div>
          <ThemeToggle />
          <Link
            href="/admin"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-ink-2 transition-colors hover:border-line-strong hover:text-brand sm:inline-flex"
          >
            <IconShield className="h-4 w-4" />
            后台
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-4 py-10 md:grid-cols-[1.6fr_1fr_1fr] lg:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white">
              <IconBookOpen className="h-[18px] w-[18px]" />
            </span>
            <span className="text-[16px] font-bold text-ink">
              {settings.site_name}
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted">
            {settings.site_description}
          </p>
          <div className="mt-4 flex items-center gap-2">
            {settings.author_github && (
              <a
                href={settings.author_github}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="GitHub"
                className="grid h-8 w-8 place-items-center rounded-lg bg-surface-2 text-ink-2 transition-colors hover:text-brand"
              >
                <IconGithub className="h-4 w-4" />
              </a>
            )}
            {settings.author_email && (
              <a
                href={`mailto:${settings.author_email}`}
                aria-label="邮箱"
                className="grid h-8 w-8 place-items-center rounded-lg bg-surface-2 text-ink-2 transition-colors hover:text-brand"
              >
                <IconMail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">快速导航</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href="/" className="transition-colors hover:text-brand">
                首页
              </Link>
            </li>
            <li>
              <Link
                href="/categories"
                className="transition-colors hover:text-brand"
              >
                分类浏览
              </Link>
            </li>
            <li>
              <Link href="/tags" className="transition-colors hover:text-brand">
                标签云
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-brand">
                关于本站
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">联系与说明</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <a
                href={`mailto:${settings.author_email}`}
                className="transition-colors hover:text-brand"
              >
                {settings.author_email}
              </a>
            </li>
            <li>{settings.footer_text}</li>
            <li>{settings.icp}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {year} {settings.site_name}. 保留所有权利 · 由 Next.js + SQLite
        强力驱动
      </div>
    </footer>
  );
}
