"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconExternalLink,
  IconLoader,
  IconSettings,
} from "@/components/icons";
import type { SiteSettings } from "@/lib/types";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-ink-2">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[11px] text-muted">{hint}</p>}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="card p-5 sm:p-6">
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      {description && (
        <p className="mt-1 text-[11px] text-muted">{description}</p>
      )}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  function update<K extends keyof SiteSettings>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        settings?: SiteSettings;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        throw new Error(data.error || "保存失败");
      }
      setForm(data.settings);
      setMessage({ type: "success", text: "站点配置已保存并生效" });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "保存失败",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          修改站点名称、作者信息、评论开关等内容，保存后前台立即生效。
        </p>
        <button type="submit" disabled={saving} className="btn btn-primary h-9">
          {saving ? (
            <>
              <IconLoader className="h-4 w-4 animate-spin" />
              保存中…
            </>
          ) : (
            "保存设置"
          )}
        </button>
      </div>

      {message && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Section title="基础信息" description="展示在浏览器标题、页头与页脚。">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="站点名称">
                <input
                  className="input"
                  required
                  maxLength={60}
                  value={form.site_name}
                  onChange={(event) => update("site_name", event.target.value)}
                />
              </Field>
              <Field label="站点副标题">
                <input
                  className="input"
                  maxLength={80}
                  value={form.site_tagline}
                  onChange={(event) => update("site_tagline", event.target.value)}
                />
              </Field>
            </div>
            <Field
              label="站点描述"
              hint="用于 SEO 描述与页脚介绍，建议 80-160 字。"
            >
              <textarea
                className="input"
                rows={3}
                maxLength={300}
                value={form.site_description}
                onChange={(event) =>
                  update("site_description", event.target.value)
                }
              />
            </Field>
            <Field label="关键词" hint="多个关键词用逗号分隔。">
              <input
                className="input"
                maxLength={300}
                value={form.site_keywords}
                onChange={(event) => update("site_keywords", event.target.value)}
              />
            </Field>
          </Section>

          <Section title="作者信息" description="显示在文章详情、侧边栏与关于页面。">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="作者昵称">
                <input
                  className="input"
                  maxLength={40}
                  value={form.author_name}
                  onChange={(event) => update("author_name", event.target.value)}
                />
              </Field>
              <Field label="联系邮箱">
                <input
                  className="input"
                  type="email"
                  maxLength={100}
                  value={form.author_email}
                  onChange={(event) => update("author_email", event.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="GitHub 地址">
                <input
                  className="input"
                  maxLength={300}
                  placeholder="https://github.com/yourname"
                  value={form.author_github}
                  onChange={(event) => update("author_github", event.target.value)}
                />
              </Field>
              <Field label="头像地址" hint="支持站内路径或 https 图片地址。">
                <input
                  className="input"
                  maxLength={500}
                  value={form.author_avatar}
                  onChange={(event) => update("author_avatar", event.target.value)}
                />
              </Field>
            </div>
            <Field label="作者简介">
              <textarea
                className="input"
                rows={3}
                maxLength={300}
                value={form.author_bio}
                onChange={(event) => update("author_bio", event.target.value)}
              />
            </Field>
          </Section>

          <Section title="内容与评论">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="列表每页文章数" hint="取值范围 1-30。">
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={30}
                  value={form.posts_per_page}
                  onChange={(event) =>
                    update("posts_per_page", event.target.value)
                  }
                />
              </Field>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-2">
                  评论功能
                </label>
                <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-surface-2 px-3">
                  <input
                    type="checkbox"
                    checked={form.comments_enabled === "1"}
                    onChange={(event) =>
                      update("comments_enabled", event.target.checked ? "1" : "0")
                    }
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span className="text-xs text-ink-2">
                    {form.comments_enabled === "1"
                      ? "已开启，访客可以提交评论"
                      : "已关闭，前台隐藏评论表单"}
                  </span>
                </label>
              </div>
            </div>
          </Section>

          <Section title="页脚与备案">
            <Field label="页脚标语">
              <input
                className="input"
                maxLength={200}
                value={form.footer_text}
                onChange={(event) => update("footer_text", event.target.value)}
              />
            </Field>
            <Field label="ICP 备案号">
              <input
                className="input"
                maxLength={100}
                value={form.icp}
                onChange={(event) => update("icp", event.target.value)}
              />
            </Field>
          </Section>

          <Section title="关于页面" description="支持 Markdown 语法。">
            <textarea
              className="input min-h-[220px] font-mono text-[13px] leading-6"
              value={form.about_content}
              onChange={(event) =>
                update("about_content", event.target.value)
              }
            />
          </Section>
        </div>

        <div className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <section className="card p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                <IconSettings className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-bold text-ink">配置说明</h3>
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
              <li>· 所有配置保存在 SQLite 的 settings 表中。</li>
              <li>· 头像与封面图片可上传到 /uploads 目录。</li>
              <li>· 关闭评论后，已有评论仍会保留。</li>
              <li>· 修改站点名称会同步更新页面标题。</li>
            </ul>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary mt-4 w-full"
            >
              {saving ? (
                <>
                  <IconLoader className="h-4 w-4 animate-spin" />
                  保存中…
                </>
              ) : (
                "保存设置"
              )}
            </button>
            <Link
              href="/"
              target="_blank"
              className="btn btn-ghost mt-2 w-full text-xs"
            >
              <IconExternalLink className="h-3.5 w-3.5" />
              预览前台效果
            </Link>
          </section>
        </div>
      </div>
    </form>
  );
}
