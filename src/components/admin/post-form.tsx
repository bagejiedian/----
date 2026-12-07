"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconChevronLeft,
  IconExternalLink,
  IconImage,
  IconLoader,
  IconPin,
  IconPlus,
  IconUpload,
  IconX,
} from "@/components/icons";
import type { Category, PostDetail, Tag } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

const TOOLBAR = [
  { label: "H2", snippet: "## 标题\n" },
  { label: "粗体", snippet: "**加粗文字**" },
  { label: "斜体", snippet: "*斜体文字*" },
  { label: "行内代码", snippet: "`代码`" },
  { label: "代码块", snippet: "~~~js\n// 代码\n~~~\n" },
  { label: "引用", snippet: "> 引用内容\n" },
  { label: "链接", snippet: "[链接文字](https://example.com)" },
  { label: "列表", snippet: "- 列表项\n" },
  { label: "分割线", snippet: "\n---\n" },
];

export function PostForm({
  mode,
  post,
  initialTagIds = [],
  categories,
  allTags,
}: {
  mode: "create" | "edit";
  post?: PostDetail;
  initialTagIds?: number[];
  categories: Category[];
  allTags: Tag[];
}) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post?.slug));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [cover, setCover] = useState(post?.cover ?? "");
  const [categoryId, setCategoryId] = useState(
    post?.category_id ? String(post.category_id) : ""
  );
  const [tagIds, setTagIds] = useState<number[]>(initialTagIds);
  const [status, setStatus] = useState<"published" | "draft">(
    post?.status ?? "draft"
  );
  const [pinned, setPinned] = useState(post?.pinned === 1);

  const [tab, setTab] = useState<"write" | "preview">("write");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (tab !== "preview") return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const response = await fetch("/api/admin/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });
        const data = (await response.json()) as { html?: string };
        if (!cancelled && response.ok) {
          setPreviewHtml(data.html ?? "");
        }
      } catch {
        /* 预览失败时保持上一次结果 */
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [tab, content]);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function insertSnippet(snippet: string) {
    const element = textareaRef.current;
    if (!element) {
      setContent((current) => current + snippet);
      return;
    }
    const start = element.selectionStart;
    const end = element.selectionEnd;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next);
    const cursor = start + snippet.length;
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(cursor, cursor);
    });
  }

  async function handleUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error || "上传失败");
      }
      setCover(data.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "上传失败"
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("请填写文章标题");
      return;
    }
    if (!content.trim()) {
      setError("请填写文章内容");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        excerpt: excerpt.trim(),
        content,
        cover: cover.trim(),
        categoryId: categoryId ? Number(categoryId) : null,
        status,
        pinned,
        tagIds,
      };
      const url =
        mode === "create"
          ? "/api/admin/posts"
          : `/api/admin/posts/${post?.id}`;
      const response = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "保存失败");
      }
      router.push("/admin/posts");
      router.refresh();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "保存失败"
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-brand"
        >
          <IconChevronLeft className="h-4 w-4" />
          返回文章列表
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" && status === "published" && post?.slug && (
            <Link
              href={`/posts/${post.slug}`}
              target="_blank"
              className="btn btn-ghost h-9"
            >
              <IconExternalLink className="h-4 w-4" />
              查看文章
            </Link>
          )}
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value === "published" ? "published" : "draft")
            }
            aria-label="文章状态"
            className="input h-9 w-auto min-w-[110px]"
          >
            <option value="draft">存为草稿</option>
            <option value="published">立即发布</option>
          </select>
          <button type="submit" disabled={saving} className="btn btn-primary h-9">
            {saving ? (
              <>
                <IconLoader className="h-4 w-4 animate-spin" />
                保存中…
              </>
            ) : mode === "create" ? (
              "保存文章"
            ) : (
              "保存修改"
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="card overflow-hidden">
          <div className="p-5 sm:p-6">
            <input
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              placeholder="请输入文章标题…"
              aria-label="文章标题"
              className="w-full border-0 bg-transparent text-[22px] font-bold leading-tight text-ink outline-none placeholder:text-muted/60"
            />
            <div className="mt-2 flex items-center gap-1 text-xs text-muted">
              <span className="shrink-0">/posts/</span>
              <input
                value={slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(event.target.value);
                }}
                placeholder="留空则根据标题自动生成"
                aria-label="文章链接别名"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-ink-2 outline-none placeholder:text-muted/60"
              />
              <button
                type="button"
                onClick={() => {
                  setSlug(slugify(title));
                  setSlugTouched(true);
                }}
                className="shrink-0 rounded px-1.5 py-0.5 text-[11px] text-brand hover:bg-brand-soft"
              >
                重新生成
              </button>
            </div>
            <textarea
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              rows={2}
              maxLength={300}
              placeholder="文章摘要（用于列表展示与 SEO 描述，留空将自动截取正文）"
              aria-label="文章摘要"
              className="input mt-4 min-h-[62px] text-[13px]"
            />
          </div>

          <div className="flex items-center justify-between border-y border-line bg-surface-2/60 px-4 py-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { key: "write", label: "编辑" },
                  { key: "preview", label: "预览" },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    tab === item.key
                      ? "bg-surface text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-muted">
              {content.length} 字符
            </span>
          </div>

          {tab === "write" ? (
            <>
              <div className="flex flex-wrap items-center gap-0.5 border-b border-line px-3 py-1.5">
                {TOOLBAR.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => insertSnippet(item.snippet)}
                    className="rounded px-2 py-1 text-[11px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-brand"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="使用 Markdown 编写正文…&#10;&#10;## 二级标题&#10;&#10;支持代码块、表格、引用、列表等语法。"
                aria-label="文章正文"
                className="min-h-[560px] w-full resize-y border-0 bg-transparent p-5 font-mono text-[13.5px] leading-7 text-ink-2 outline-none placeholder:text-muted/50"
              />
            </>
          ) : (
            <div className="min-h-[560px] px-5 py-6 sm:px-7">
              {previewLoading ? (
                <div className="space-y-3">
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-11/12" />
                  <div className="skeleton h-3 w-4/5" />
                </div>
              ) : previewHtml ? (
                <div
                  className="prose-blog"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                  <IconImage className="h-8 w-8 text-muted/40" />
                  <p className="mt-2 text-xs text-muted">
                    还没有可以预览的内容
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h3 className="text-sm font-bold text-ink">发布设置</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="post-status"
                  className="mb-1.5 block text-xs text-ink-2"
                >
                  文章状态
                </label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target.value === "published" ? "published" : "draft"
                    )
                  }
                  className="input h-9"
                >
                  <option value="draft">草稿</option>
                  <option value="published">已发布</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-surface-2 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(event) => setPinned(event.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span className="flex items-center gap-1 text-xs font-medium text-ink-2">
                  <IconPin className="h-3.5 w-3.5" />
                  置顶到列表顶部
                </span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary w-full"
              >
                {saving ? (
                  <>
                    <IconLoader className="h-4 w-4 animate-spin" />
                    保存中…
                  </>
                ) : (
                  "保存文章"
                )}
              </button>
              {mode === "create" && (
                <p className="text-center text-[11px] text-muted">
                  保存后将自动生成文章链接
                </p>
              )}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">封面图</h3>
              {cover && (
                <button
                  type="button"
                  onClick={() => setCover("")}
                  className="inline-flex items-center gap-0.5 text-[11px] text-muted hover:text-red-500"
                >
                  <IconX className="h-3 w-3" />
                  移除
                </button>
              )}
            </div>
            <div className="mt-3 aspect-[16/9] overflow-hidden rounded-lg border border-line bg-surface-2">
              {cover ? (
                <img
                  src={cover}
                  alt="封面预览"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1 text-muted">
                  <IconImage className="h-6 w-6 opacity-60" />
                  <span className="text-[11px]">暂无封面</span>
                </div>
              )}
            </div>
            <input
              value={cover}
              onChange={(event) => setCover(event.target.value)}
              placeholder="/uploads/xxx.jpg 或 https://…"
              aria-label="封面图地址"
              className="input mt-3 h-9 text-xs"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(event) =>
                handleUpload(event.target.files?.[0] ?? null)
              }
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn btn-ghost mt-2 h-9 w-full text-xs"
            >
              {uploading ? (
                <>
                  <IconLoader className="h-3.5 w-3.5 animate-spin" />
                  上传中…
                </>
              ) : (
                <>
                  <IconUpload className="h-3.5 w-3.5" />
                  上传本地图片
                </>
              )}
            </button>
          </section>

          <section className="card p-5">
            <h3 className="text-sm font-bold text-ink">分类与标签</h3>
            <div className="mt-4">
              <label
                htmlFor="post-category"
                className="mb-1.5 block text-xs text-ink-2"
              >
                所属分类
              </label>
              <select
                id="post-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="input h-9"
              >
                <option value="">未分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={String(category.id)}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <p className="mb-1.5 text-xs text-ink-2">文章标签</p>
              <div className="flex flex-wrap gap-1.5">
                {allTags.length === 0 ? (
                  <p className="text-[11px] text-muted">
                    还没有标签，请先在「分类与标签」中创建。
                  </p>
                ) : (
                  allTags.map((tag) => {
                    const selected = tagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() =>
                          setTagIds((current) =>
                            selected
                              ? current.filter((id) => id !== tag.id)
                              : [...current, tag.id]
                          )
                        }
                        className={cn(
                          "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                          selected
                            ? "border-brand bg-brand text-white"
                            : "border-line bg-surface-2 text-ink-2 hover:border-brand/40 hover:text-brand"
                        )}
                      >
                        #{tag.name}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <Link
              href="/admin/taxonomy"
              className="mt-4 inline-flex items-center gap-1 text-[11px] text-brand hover:underline"
            >
              <IconPlus className="h-3 w-3" />
              管理分类与标签
            </Link>
          </section>
        </div>
      </div>
    </form>
  );
}
