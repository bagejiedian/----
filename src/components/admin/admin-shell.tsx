"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  IconBookOpen,
  IconExternalLink,
  IconFileText,
  IconFolderTree,
  IconLayoutDashboard,
  IconLoader,
  IconLogOut,
  IconMenu,
  IconMessagesSquare,
  IconSettings,
  IconX,
} from "@/components/icons";
import type { AdminUser } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "数据总览",
    icon: IconLayoutDashboard,
    exact: true,
  },
  { href: "/admin/posts", label: "文章管理", icon: IconFileText },
  { href: "/admin/taxonomy", label: "分类与标签", icon: IconFolderTree },
  {
    href: "/admin/comments",
    label: "评论审核",
    icon: IconMessagesSquare,
    badge: true,
  },
  { href: "/admin/settings", label: "站点设置", icon: IconSettings },
];

function getPageTitle(pathname: string): string {
  if (pathname === "/admin") return "数据总览";
  if (pathname.startsWith("/admin/posts/new")) return "写文章";
  if (/^\/admin\/posts\/\d+\/edit/.test(pathname)) return "编辑文章";
  if (pathname.startsWith("/admin/posts")) return "文章管理";
  if (pathname.startsWith("/admin/taxonomy")) return "分类与标签";
  if (pathname.startsWith("/admin/comments")) return "评论审核";
  if (pathname.startsWith("/admin/settings")) return "站点设置";
  return "管理后台";
}

export function AdminShell({
  admin,
  pendingComments,
  children,
}: {
  admin: AdminUser;
  pendingComments: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0f172a] text-slate-300">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 px-5">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white">
          <IconBookOpen className="h-[18px] w-[18px]" />
        </span>
        <span>
          <span className="block text-sm font-bold text-white">博客控制台</span>
          <span className="block text-[10px] text-slate-500">
            Content Management
          </span>
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          内容管理
        </p>
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-[#2563eb] text-white shadow-[0_10px_22px_-14px_rgba(37,99,235,0.9)]"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.badge && pendingComments > 0 && (
                <span className="rounded-full bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {pendingComments > 99 ? "99+" : pendingComments}
                </span>
              )}
            </Link>
          );
        })}

        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          系统
        </p>
        {NAV_ITEMS.slice(4).map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-[#2563eb] text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="mb-3 flex items-center gap-2.5 rounded-lg bg-white/5 px-3 py-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#60a5fa] to-[#2563eb] text-xs font-bold text-white">
            {initials(admin.display_name || admin.username)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-white">
              {admin.display_name || admin.username}
            </span>
            <span className="block truncate text-[10px] text-slate-500">
              @{admin.username}
            </span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-1 rounded-lg bg-white/5 py-2 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <IconExternalLink className="h-3.5 w-3.5" />
            前台
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-1 rounded-lg bg-white/5 py-2 text-[11px] font-medium text-slate-300 transition-colors hover:bg-red-500/20 hover:text-red-300"
          >
            <IconLogOut className="h-3.5 w-3.5" />
            退出
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-page">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block">
        {sidebarContent}
      </aside>

      <div className="min-w-0 lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:px-7">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="打开菜单"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-2 lg:hidden"
          >
            <IconMenu className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-bold tracking-tight text-ink">
            {getPageTitle(pathname)}
          </h1>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink-2 transition-colors hover:border-brand/40 hover:text-brand sm:inline-flex"
            >
              <IconExternalLink className="h-3.5 w-3.5" />
              查看站点
            </Link>
            <span className="hidden h-6 w-px bg-line sm:block" />
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#60a5fa] to-[#2563eb] text-xs font-bold text-white">
                {initials(admin.display_name || admin.username)}
              </span>
              <span className="hidden text-xs font-medium text-ink-2 sm:block">
                {admin.display_name || admin.username}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="退出登录"
              className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-2 transition-colors hover:border-red-200 hover:text-red-500"
            >
              {loggingOut ? (
                <IconLoader className="h-4 w-4 animate-spin" />
              ) : (
                <IconLogOut className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] p-4 lg:p-7">
          {children}
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[268px] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="关闭菜单"
              className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <IconX className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
