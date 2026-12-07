"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IconFolder,
  IconHome,
  IconMenu,
  IconSearch,
  IconShield,
  IconTag,
  IconUser,
  IconX,
} from "@/components/icons";

const LINKS = [
  { href: "/", label: "首页", icon: IconHome },
  { href: "/categories", label: "分类", icon: IconFolder },
  { href: "/tags", label: "标签", icon: IconTag },
  { href: "/about", label: "关于", icon: IconUser },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="打开导航菜单"
        onClick={() => setOpen((value) => !value)}
        className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-2"
      >
        {open ? <IconX className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-16 z-40 border-b border-line bg-surface p-4 shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]">
          <form action="/search" className="relative mb-3">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              required
              placeholder="输入关键词搜索..."
              className="input pl-9"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {LINKS.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "border-brand/30 bg-brand-soft text-brand"
                      : "border-line text-ink-2"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/admin"
            className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-surface-2 py-2.5 text-sm font-medium text-ink-2"
          >
            <IconShield className="h-4 w-4" />
            进入管理后台
          </Link>
        </div>
      )}
    </div>
  );
}
