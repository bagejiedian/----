"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconFileText,
  IconLoader,
  IconPencil,
  IconPin,
  IconSearch,
  IconTrash,
} from "@/components/icons";
import { Pagination } from "@/components/site/pagination";
import type { Category, Paginated, PostSummary } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function PostsManager({
  initial,
  categories,
  filters,
}: {
  initial: Paginated<PostSummary>;
  categories: Category[];
  filters: { q: string; status: string; category: string };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState(initial.items);
  const [q, setQ] = useState(filters.q);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setItems(initial.items);
  }, [initial]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  function applyFilters(next: {
    q?: string;
    status?: string;
    category?: string;
  }) {
    const params = new URLSearchParams();
    const nextQ = next.q !== undefined ? next.q : filters.q;
    const nextStatus =
      next.status !== undefined ? next.status : filters.status;
    const nextCategory =
      next.category !== undefined ? next.category : filters.category;
    if (nextQ) params.set("q", nextQ);
    if (nextStatus) params.set("status", nextStatus);
    if (nextCategory) params.set("category", nextCategory);
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/admin/posts?${query}` : "/admin/posts");
    });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters({ q: q.trim() });
  }

  async function updatePost(
    id: number,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "操作失败");
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status:
                  body.status === "published" || body.status === "draft"
                    ? body.status
                    : item.status,
                pinned:
                  body.pinned !== undefined
                    ? body.pinned
                      ? 1
                      : 0
                    : item.pinned,
              }
            : item
        )
      );
      setMessage({ type: "success", text: successText });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "操作失败",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(post: PostSummary) {
    if (!window.confirm(`确定删除《${post.title}》吗？该操作不可恢复。`)) {
      return;
    }
    setBusyId(post.id);
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "删除失败");
      setItems((current) => current.filter((item) => item.id !== post.id));
      setMessage({ type: "success", text: "文章已删除" });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "删除失败",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2.5 p-3.5">
        <form onSubmit={handleSearch} className="relative min-w-[200px] flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="搜索文章标题或内容…"
            className="input h-9 pl-9"
          />
        </form>
        <select
          value={filters.status}
          onChange={(event) => applyFilters({ status: event.target.value })}
          aria-label="状态筛选"
          className="input h-9 w-auto min-w-[104px]"
        >
          <option value="">全部状态</option>
          <option value="published">已发布</option>
          <option value="draft">草稿箱</option>
        </select>
        <select
          value={filters.category}
          onChange={(event) => applyFilters({ category: event.target.value })}
          aria-label="分类筛选"
          className="input h-9 w-auto min-w-[112px]"
        >
          <option value="">全部分类</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        {(filters.q || filters.status || filters.category) && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              applyFilters({ q: "", status: "", category: "" });
            }}
            className="btn btn-ghost h-9 text-xs"
          >
            重置
          </button>
        )}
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

      <div
        className={`card overflow-hidden transition-opacity ${
          pending ? "opacity-60" : ""
        }`}
      >
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-[11px] uppercase tracking-wider text-muted">
                <th className="px-5 py-3 font-semibold">文章</th>
                <th className="px-3 py-3 font-semibold">分类</th>
                <th className="px-3 py-3 font-semibold">状态</th>
                <th className="px-3 py-3 font-semibold">数据</th>
                <th className="px-3 py-3 font-semibold">更新时间</th>
                <th className="px-5 py-3 text-right font-semibold">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <IconFileText className="mx-auto h-8 w-8 text-muted/40" />
                    <p className="mt-2 text-xs text-muted">没有找到文章</p>
                  </td>
                </tr>
              ) : (
                items.map((post) => (
                  <tr
                    key={post.id}
                    className="group transition-colors hover:bg-surface-2/60"
                  >
                    <td className="max-w-[340px] px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md border border-line bg-surface-2">
                          {post.cover ? (
                            <img
                              src={post.cover}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-[10px] text-muted">
                              无封面
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/posts/${post.id}/edit`}
                            className="line-clamp-1 text-[13px] font-semibold text-ink transition-colors hover:text-brand"
                          >
                            {post.title}
                          </Link>
                          <p className="mt-0.5 truncate text-[10px] text-muted">
                            /{post.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-ink-2">
                      {post.category_name || "未分类"}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={post.status}
                        disabled={busyId === post.id}
                        onChange={(event) =>
                          updatePost(
                            post.id,
                            { status: event.target.value },
                            event.target.value === "published"
                              ? "文章已发布"
                              : "文章已转为草稿"
                          )
                        }
                        aria-label="修改文章状态"
                        className={`h-7 cursor-pointer rounded-md border-0 px-2 text-[11px] font-medium outline-none ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                            : "bg-surface-2 text-muted"
                        }`}
                      >
                        <option value="published">已发布</option>
                        <option value="draft">草稿</option>
                      </select>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-muted">
                      <span className="block">{post.views} 浏览</span>
                      <span className="block">{post.comment_count} 评论</span>
                    </td>
                    <td className="px-3 py-3 text-[11px] text-muted">
                      {formatDate(post.updated_at)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updatePost(
                              post.id,
                              { pinned: post.pinned !== 1 },
                              post.pinned === 1 ? "已取消置顶" : "已置顶"
                            )
                          }
                          disabled={busyId === post.id}
                          title={post.pinned === 1 ? "取消置顶" : "置顶文章"}
                          className={`grid h-7 w-7 place-items-center rounded-md transition-colors ${
                            post.pinned === 1
                              ? "bg-brand-soft text-brand"
                              : "text-muted hover:bg-surface-2 hover:text-ink-2"
                          }`}
                        >
                          <IconPin className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          title="编辑"
                          className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-brand"
                        >
                          <IconPencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          disabled={busyId === post.id}
                          title="删除"
                          className="grid h-7 w-7 place-items-center rounded-md text-muted transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                        >
                          {busyId === post.id ? (
                            <IconLoader className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <IconTrash className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-line md:hidden">
          {items.length === 0 ? (
            <p className="px-5 py-14 text-center text-xs text-muted">
              没有找到文章
            </p>
          ) : (
            items.map((post) => (
              <div key={post.id} className="p-4">
                <div className="flex gap-3">
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-surface-2">
                    {post.cover ? (
                      <img
                        src={post.cover}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="line-clamp-2 text-[13px] font-semibold text-ink"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-1 text-[10px] text-muted">
                      {post.category_name || "未分类"} · {post.views} 浏览 ·{" "}
                      {post.comment_count} 评论
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                      post.status === "published"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    {post.status === "published" ? "已发布" : "草稿"}
                  </span>
                  {post.pinned === 1 && (
                    <span className="rounded bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand">
                      置顶
                    </span>
                  )}
                  <span className="ml-auto text-[10px] text-muted">
                    {formatDate(post.updated_at)}
                  </span>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="btn btn-ghost h-7 px-2.5 text-[11px]"
                  >
                    编辑
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="btn btn-danger h-7 px-2.5 text-[11px]"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <Pagination
          page={initial.page}
          totalPages={initial.totalPages}
          basePath="/admin/posts"
          params={{
            q: filters.q || undefined,
            status: filters.status || undefined,
            category: filters.category || undefined,
          }}
        />
      </div>
    </div>
  );
}
