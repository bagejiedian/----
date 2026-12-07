"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBookOpen,
  IconCheckCircle,
  IconEye,
  IconLoader,
  IconLock,
  IconUser,
} from "@/components/icons";

const FEATURES = [
  "文章、分类、标签统一管理",
  "评论审核，过滤垃圾内容",
  "站点配置实时生效，无需改代码",
];

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "登录失败，请稍后重试");
      }
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败，请稍后重试");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-page lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#0b1220] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#2563eb]/30 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#0ea5e9]/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] shadow-lg">
            <IconBookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold">博客管理后台</p>
            <p className="text-[11px] text-slate-400">Content Console</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-[34px] font-bold leading-tight">
            让写作回归简单，
            <br />
            把内容握在自己手里。
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-400">
            这是一个轻量、可控的个人博客系统。所有文章、评论与配置都存储在你自己掌控的数据库中。
          </p>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 text-sm text-slate-300"
              >
                <IconCheckCircle className="h-4 w-4 text-[#4ade80]" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-slate-500">
          Next.js · SQLite · Tailwind CSS
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white">
              <IconBookOpen className="h-5 w-5" />
            </span>
            <span className="text-base font-bold text-ink">博客管理后台</span>
          </div>

          <div className="card p-6 sm:p-7">
            <h1 className="text-xl font-bold tracking-tight text-ink">
              管理员登录
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              请使用管理员账号登录，管理文章、评论与站点配置。
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-xs font-medium text-ink-2"
                >
                  用户名
                </label>
                <div className="relative">
                  <IconUser className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="username"
                    className="input pl-9"
                    placeholder="请输入用户名"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-medium text-ink-2"
                >
                  密码
                </label>
                <div className="relative">
                  <IconLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="password"
                    className="input pl-9 pr-10"
                    type={showPassword ? "text" : "password"}
                    placeholder="请输入密码"
                    autoComplete="current-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "隐藏密码" : "显示密码"}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink-2"
                  >
                    <IconEye className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary h-10 w-full"
              >
                {loading ? (
                  <>
                    <IconLoader className="h-4 w-4 animate-spin" />
                    登录中…
                  </>
                ) : (
                  <>
                    登录后台
                    <IconArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 rounded-lg bg-surface-2 px-3 py-2.5 text-[11px] leading-5 text-muted">
              首次部署的默认账号为 admin，密码见项目 README。登录后请尽快修改环境变量并重建数据库，或自行替换管理员密码。
            </p>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs text-muted transition-colors hover:text-brand"
            >
              ← 返回博客首页
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
