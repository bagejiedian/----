"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLoader,
  IconMessageCircle,
} from "@/components/icons";
import type { CommentItem } from "@/lib/types";
import { cn, initials, relativeTime } from "@/lib/utils";

const AVATAR_GRADIENTS = [
  "from-[#60a5fa] to-[#2563eb]",
  "from-[#34d399] to-[#059669]",
  "from-[#fbbf24] to-[#f59e0b]",
  "from-[#a78bfa] to-[#7c3aed]",
  "from-[#fb7185] to-[#e11d48]",
  "from-[#38bdf8] to-[#0284c7]",
];

function avatarClass(name: string): string {
  const code = name.charCodeAt(0) || 0;
  return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
}

export function CommentSection({
  postId,
  comments,
  enabled,
}: {
  postId: number;
  comments: CommentItem[];
  enabled: boolean;
}) {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const count = comments.length;
  const commentList = useMemo(() => comments, [comments]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, nickname, email, content, website }),
      });
      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "提交失败，请稍后重试");
      }
      setMessage({
        type: "success",
        text: data.message || "评论已提交，审核通过后会展示在下方。",
      });
      setContent("");
      setWebsite("");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "提交失败，请稍后重试",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="comments" className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-7">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <IconMessageCircle className="h-4 w-4" />
          </span>
          <h2 className="text-[17px] font-bold text-ink">
            评论
            <span className="ml-1.5 text-sm font-normal text-muted">
              ({count})
            </span>
          </h2>
        </div>
        <span className="text-xs text-muted">
          评论提交后需审核，通过后即可展示
        </span>
      </header>

      <div className="px-5 py-5 sm:px-7">
        {!enabled ? (
          <div className="rounded-xl border border-line bg-surface-2 px-4 py-5 text-center text-sm text-muted">
            评论功能已关闭，你仍然可以阅读文章内容。
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="input"
                placeholder="昵称（必填）"
                aria-label="昵称"
                required
                minLength={2}
                maxLength={30}
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
              />
              <input
                className="input"
                type="email"
                placeholder="邮箱（选填，不会公开）"
                aria-label="邮箱"
                maxLength={100}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="relative">
              <textarea
                className="input min-h-[112px]"
                placeholder="说点什么吧，交流让思考更完整…"
                aria-label="评论内容"
                required
                minLength={2}
                maxLength={1000}
                value={content}
                onChange={(event) => setContent(event.target.value)}
              />
              <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] text-muted">
                {content.length}/1000
              </span>
            </div>
            <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden">
              <label>
                请勿填写
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </label>
            </div>

            {message && (
              <div
                className={cn(
                  "flex items-start gap-2 rounded-lg px-3.5 py-3 text-sm",
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                )}
              >
                {message.type === "success" ? (
                  <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                {message.text}
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted">
                支持纯文本，请文明发言
              </span>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <IconLoader className="h-4 w-4 animate-spin" />
                    提交中…
                  </>
                ) : (
                  "发表评论"
                )}
              </button>
            </div>
          </form>
        )}

        <ul className="mt-6 divide-y divide-line">
          {commentList.length === 0 ? (
            <li className="py-10 text-center">
              <IconMessageCircle className="mx-auto h-8 w-8 text-muted/50" />
              <p className="mt-2 text-sm text-muted">
                还没有评论，来说两句吧
              </p>
            </li>
          ) : (
            commentList.map((comment) => (
              <li key={comment.id} className="flex gap-3 py-4">
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold text-white",
                    avatarClass(comment.nickname)
                  )}
                >
                  {initials(comment.nickname)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-ink">
                      {comment.nickname}
                    </span>
                    <span className="text-xs text-muted">
                      {relativeTime(comment.created_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-7 text-ink-2">
                    {comment.content}
                  </p>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}
