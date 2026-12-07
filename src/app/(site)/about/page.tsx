import Link from "next/link";
import type { Metadata } from "next";
import {
  IconAtSign,
  IconGithub,
  IconMail,
  IconUser,
} from "@/components/icons";
import { MarkdownView } from "@/components/site/markdown-view";
import { Sidebar } from "@/components/site/sidebar";
import { readSettings } from "@/lib/settings";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "关于",
  description: "关于本站与作者",
};

export default function AboutPage() {
  const settings = readSettings();

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="relative h-28 bg-gradient-to-r from-[#2563eb] via-[#3b82f6] to-[#60a5fa]">
              <div className="absolute -bottom-9 left-6 h-20 w-20 overflow-hidden rounded-2xl border-4 border-surface bg-gradient-to-br from-[#60a5fa] to-[#2563eb] shadow-lg">
                {settings.author_avatar ? (
                  <img
                    src={settings.author_avatar}
                    alt={settings.author_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center text-2xl font-bold text-white">
                    {initials(settings.author_name)}
                  </span>
                )}
              </div>
            </div>
            <div className="px-6 pb-6 pt-12 sm:px-8">
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {settings.author_name}
              </h1>
              <p className="mt-1 text-sm text-brand">{settings.site_tagline}</p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                {settings.author_bio}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`mailto:${settings.author_email}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs font-medium text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                >
                  <IconMail className="h-3.5 w-3.5" />
                  {settings.author_email}
                </a>
                {settings.author_github && (
                  <a
                    href={settings.author_github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs font-medium text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <IconGithub className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </section>

          <section className="card px-6 py-7 sm:px-8">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                <IconUser className="h-4 w-4" />
              </span>
              <h2 className="text-[17px] font-bold text-ink">关于本站</h2>
            </div>
            <MarkdownView markdown={settings.about_content} />
          </section>

          <section className="card px-6 py-7 sm:px-8">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                <IconAtSign className="h-4 w-4" />
              </span>
              <h2 className="text-[17px] font-bold text-ink">联系方式</h2>
            </div>
            <p className="mt-3 text-sm leading-7 text-muted">
              如果你对文章内容有疑问，或者想聊聊技术、合作，欢迎随时联系我。
              你也可以直接回到
              <Link href="/" className="mx-1 text-brand hover:underline">
                文章列表
              </Link>
              继续浏览。
            </p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface-2 p-4">
                <dt className="text-xs text-muted">邮箱</dt>
                <dd className="mt-1 break-all text-sm font-medium text-ink">
                  {settings.author_email}
                </dd>
              </div>
              <div className="rounded-xl border border-line bg-surface-2 p-4">
                <dt className="text-xs text-muted">GitHub</dt>
                <dd className="mt-1 truncate text-sm font-medium text-ink">
                  {settings.author_github || "未填写"}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <Sidebar />
      </div>
    </div>
  );
}
