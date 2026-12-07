import Link from "next/link";
import {
  IconArrowRight,
  IconBarChart,
  IconCheckCircle,
  IconFileText,
  IconFlame,
  IconFolderTree,
  IconMessagesSquare,
  IconPlus,
  IconTrendingUp,
} from "@/components/icons";
import { getDashboardStats } from "@/lib/queries";
import { requireAdminPage } from "@/lib/auth";
import { formatDate, relativeTime } from "@/lib/utils";
import type { CommentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<CommentStatus, string> = {
  pending: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  approved:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  rejected: "bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400",
};

const STATUS_LABELS: Record<CommentStatus, string> = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
};

function formatNumber(value: number): string {
  return value.toLocaleString("zh-CN");
}

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage();
  const stats = getDashboardStats();
  const trendTotal = stats.trend.reduce((sum, item) => sum + item.count, 0);
  const maxTrend = Math.max(...stats.trend.map((item) => item.count), 1);

  const cards = [
    {
      label: "文章总数",
      value: formatNumber(stats.posts.total),
      sub: `已发布 ${stats.posts.published} · 草稿 ${stats.posts.draft}`,
      Icon: IconFileText,
      color: "#2563eb",
      soft: "rgba(37, 99, 235, 0.1)",
      href: "/admin/posts",
    },
    {
      label: "待审核评论",
      value: formatNumber(stats.comments.pending),
      sub: `评论总数 ${stats.comments.total}`,
      Icon: IconMessagesSquare,
      color: "#f59e0b",
      soft: "rgba(245, 158, 11, 0.12)",
      href: "/admin/comments",
    },
    {
      label: "累计浏览量",
      value: formatNumber(stats.totalViews),
      sub: `近 14 天 ${formatNumber(trendTotal)} 次`,
      Icon: IconBarChart,
      color: "#10b981",
      soft: "rgba(16, 185, 129, 0.12)",
      href: "#trend",
    },
    {
      label: "分类 / 标签",
      value: `${stats.categoryCount} / ${stats.tagCount}`,
      sub: "内容结构",
      Icon: IconFolderTree,
      color: "#8b5cf6",
      soft: "rgba(139, 92, 246, 0.12)",
      href: "/admin/taxonomy",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            你好，{admin.display_name || admin.username}
          </h2>
          <p className="mt-1 text-sm text-muted">
            这里是站点运行概况，今天也来记录一点什么吧。
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/comments" className="btn btn-ghost">
            评论审核
          </Link>
          <Link href="/admin/posts/new" className="btn btn-primary">
            <IconPlus className="h-4 w-4" />
            写文章
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.Icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="card card-hover p-5"
            >
              <div className="flex items-start justify-between">
                <span
                  className="grid h-10 w-10 place-items-center rounded-xl"
                  style={{ background: card.soft, color: card.color }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <IconArrowRight className="h-4 w-4 text-muted/50" />
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight text-ink">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted">
                {card.label} · {card.sub}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section id="trend" className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                <IconTrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-ink">近 14 天访问趋势</h3>
                <p className="text-[11px] text-muted">
                  文章详情页浏览量统计
                </p>
              </div>
            </div>
            <span className="text-xs text-muted">
              合计 <strong className="text-ink">{formatNumber(trendTotal)}</strong> 次
            </span>
          </div>

          <div className="mt-6 flex h-44 items-end gap-1.5 sm:gap-2">
            {stats.trend.map((item) => (
              <div
                key={item.date}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                title={`${item.date}：${item.count} 次浏览`}
              >
                <span className="text-[10px] font-medium text-muted opacity-0 transition-opacity group-hover:opacity-100">
                  {item.count}
                </span>
                <div
                  className="w-full max-w-[30px] rounded-t-md bg-gradient-to-t from-[#2563eb] to-[#60a5fa] transition-all group-hover:from-[#1d4ed8] group-hover:to-[#93c5fd]"
                  style={{
                    height: `${Math.max(4, Math.round((item.count / maxTrend) * 100))}%`,
                  }}
                />
                <span className="w-full truncate text-center text-[9px] text-muted sm:text-[10px]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2">
              <IconMessagesSquare className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-bold text-ink">最新评论</h3>
            </div>
            <Link
              href="/admin/comments"
              className="text-xs text-muted transition-colors hover:text-brand"
            >
              全部
            </Link>
          </div>
          <div className="flex-1 divide-y divide-line px-5">
            {stats.recentComments.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted">
                还没有评论
              </p>
            ) : (
              stats.recentComments.map((comment) => (
                <div key={comment.id} className="py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink">
                      {comment.nickname}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[comment.status]}`}
                    >
                      {STATUS_LABELS[comment.status]}
                    </span>
                    <span className="ml-auto text-[10px] text-muted">
                      {relativeTime(comment.created_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink-2">
                    {comment.content}
                  </p>
                  {comment.post_title && (
                    <p className="mt-1 truncate text-[10px] text-muted">
                      来自《{comment.post_title}》
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2">
              <IconFlame className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-bold text-ink">热门文章</h3>
            </div>
            <Link
              href="/admin/posts"
              className="text-xs text-muted transition-colors hover:text-brand"
            >
              管理
            </Link>
          </div>
          <div className="divide-y divide-line px-5">
            {stats.hotPosts.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted">
                暂无文章数据
              </p>
            ) : (
              stats.hotPosts.map((post, index) => (
                <div key={post.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-[11px] font-bold ${
                      index < 3
                        ? "bg-gradient-to-br from-[#ff9f1a] to-[#ff5c3d] text-white"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink">
                      {post.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {post.category_name || "未分类"} ·{" "}
                      {formatDate(post.created_at)}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-muted">
                    {formatNumber(post.views)} 次
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2">
              <IconCheckCircle className="h-4 w-4 text-brand" />
              <h3 className="text-sm font-bold text-ink">最近更新</h3>
            </div>
            <Link
              href="/admin/posts"
              className="text-xs text-muted transition-colors hover:text-brand"
            >
              管理
            </Link>
          </div>
          <div className="divide-y divide-line px-5">
            {stats.recentPosts.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted">
                还没有文章
              </p>
            ) : (
              stats.recentPosts.map((post) => (
                <div key={post.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      post.status === "published"
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    {post.status === "published" ? "已发布" : "草稿"}
                  </span>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="min-w-0 flex-1 truncate text-xs font-medium text-ink transition-colors hover:text-brand"
                  >
                    {post.title}
                  </Link>
                  <span className="shrink-0 text-[10px] text-muted">
                    {formatDate(post.updated_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
