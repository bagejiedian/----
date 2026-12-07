"use client";

import { useEffect, useState } from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconCheckCircle,
  IconLoader,
  IconMessageCircle,
  IconTrash,
  IconX,
} from "@/components/icons";
import type { CommentItem, CommentStatus, Paginated } from "@/lib/types";
import { initials, relativeTime } from "@/lib/utils";

type Filter = CommentStatus | "all";

const TABS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "全部" },
  { key: "pending", label: "待审核" },
  { key: "approved", label: "已通过" },
  { key: "rejected", label: "已拒绝" },
];

const STATUS_STYLES: Record<CommentStatus, string> = {
  pending:
    "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  approved:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  rejected: "bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400",
};

const STATUS_LABELS: Record<CommentStatus, string> = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
};

export function CommentsManager({
  initial,
  initialCounts,
}: {
  initial: Paginated<CommentItem>;
  initialCounts: Record<CommentStatus | "total", number>;
}) {
  const [status, setStatus] = useState<Filter>("all");
  const [data, setData] = useState(initial);
  const [counts, setCounts] = useState(initialCounts);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  async function load(nextStatus: Filter, page: number) {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/admin/comments?status=${nextStatus}&page=${page}`
      );
      const payload = (await response.json()) as Paginated<CommentItem> & {
        counts: Record<CommentStatus | "total", number>;
        error?: string;
      };
      if (!response.ok) throw new Error(payload.error || "加载失败");
      setData({
        items: payload.items,
        total: payload.total,
        page: payload.page,
        perPage: payload.perPage,
        totalPages: payload.totalPages,
      });
      setCounts(payload.counts);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "加载失败",
      });
    } finally {
      setLoading(false);
    }
  }

  function switchTab(next: Filter) {
    setStatus(next);
    load(next, 1);
  }

  async function updateStatus(id: number, next: CommentStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/comments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "操作失败");
      setMessage({
        type: "success",
        text:
          next === "approved"
            ? "评论已通过审核"
            : next === "rejected"
              ? "评论已拒绝"
              : "评论已转为待审核",
      });
      await load(status, data.page);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "操作失败",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(comment: CommentItem) {
    if (!window.confirm("确定删除这条评论吗？该操作不可恢复。")) return;
    setBusyId(comment.id);
    try {
      const response = await fetch(`/api/admin/comments/${comment.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "删除失败");
      setMessage({ type: "success", text: "评论已删除" });
      await load(status, data.page);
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

      <div className="card flex flex-wrap items-center gap-1 p-2">
        {TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? counts.total
              : counts[tab.key as CommentStatus] ?? 0;
          const active = status === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => switchTab(tab.key)}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-brand text-white"
                  : "text-ink-2 hover:bg-surface-2"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-surface-2 text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="space-y-2">
                <div className="skeleton h-4 w-40" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-4/5" />
              </div>
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16">
            <IconMessageCircle className="h-8 w-8 text-muted/40" />
            <p className="mt-2 text-xs text-muted">这里还没有评论</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {data.items.map((comment) => (
              <li key={comment.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#60a5fa] to-[#2563eb] text-[11px] font-bold text-white">
                    {initials(comment.nickname)}
                  </span>
                  <span className="text-[13px] font-semibold text-ink">
                    {comment.nickname}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[comment.status]}`}
                  >
                    {STATUS_LABELS[comment.status]}
                  </span>
                  <span className="text-[11px] text-muted">
                    {relativeTime(comment.created_at)}
                  </span>
                  <span className="hidden text-[10px] text-muted sm:inline">
                    IP {comment.ip}
                  </span>
                  {comment.post_title && (
                    <a
                      href={`/posts/${comment.post_slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto max-w-[220px] truncate text-[11px] text-brand hover:underline"
                    >
                      {comment.post_title}
                    </a>
                  )}
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-surface-2 px-3.5 py-2.5 text-[13px] leading-6 text-ink-2">
                  {comment.content}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5">
                  {comment.status !== "approved" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(comment.id, "approved")}
                      disabled={busyId === comment.id}
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-emerald-50 px-2.5 text-[11px] font-medium text-emerald-600 transition-colors hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-500/10 dark:text-emerald-400"
                    >
                      <IconCheck className="h-3.5 w-3.5" />
                      通过
                    </button>
                  )}
                  {comment.status !== "rejected" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(comment.id, "rejected")}
                      disabled={busyId === comment.id}
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-surface-2 px-2.5 text-[11px] font-medium text-muted transition-colors hover:text-ink-2 disabled:opacity-50"
                    >
                      <IconX className="h-3.5 w-3.5" />
                      拒绝
                    </button>
                  )}
                  {comment.status !== "pending" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(comment.id, "pending")}
                      disabled={busyId === comment.id}
                      className="inline-flex h-7 items-center rounded-md bg-surface-2 px-2.5 text-[11px] font-medium text-muted transition-colors hover:text-ink-2 disabled:opacity-50"
                    >
                      转为待审
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(comment)}
                    disabled={busyId === comment.id}
                    className="inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:hover:bg-red-500/10"
                  >
                    {busyId === comment.id ? (
                      <IconLoader className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <IconTrash className="h-3.5 w-3.5" />
                    )}
                    删除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {data.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
            <span className="text-[11px] text-muted">
              共 {data.total} 条，第 {data.page} / {data.totalPages} 页
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => load(status, data.page - 1)}
                disabled={data.page <= 1 || loading}
                className="btn btn-ghost h-7 px-2.5 text-[11px]"
              >
                上一页
              </button>
              <button
                type="button"
                onClick={() => load(status, data.page + 1)}
                disabled={data.page >= data.totalPages || loading}
                className="btn btn-ghost h-7 px-2.5 text-[11px]"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
