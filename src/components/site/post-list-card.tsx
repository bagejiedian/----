import type { ReactNode } from "react";
import { IconFileText } from "@/components/icons";
import { PostRow } from "@/components/site/post-row";
import type { PostSummary } from "@/lib/types";

export function EmptyState({
  title = "暂无内容",
  description,
  icon,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-muted">
        {icon ?? <IconFileText className="h-6 w-6" />}
      </div>
      <p className="mt-4 text-sm font-semibold text-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-6 text-muted">
          {description}
        </p>
      )}
    </div>
  );
}

export function PostListCard({
  title,
  posts,
  headerRight,
  footer,
  emptyTitle,
  emptyDescription,
}: {
  title: ReactNode;
  posts: PostSummary[];
  headerRight?: ReactNode;
  footer?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  return (
    <section className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <IconFileText className="h-4 w-4" />
          </span>
          <h2 className="text-[17px] font-bold text-ink">{title}</h2>
        </div>
        {headerRight}
      </header>
      <div className="px-5">
        {posts.length === 0 ? (
          <EmptyState
            title={emptyTitle ?? "暂无文章"}
            description={
              emptyDescription ?? "这里还没有内容，去写点什么吧。"
            }
          />
        ) : (
          posts.map((post) => <PostRow key={post.id} post={post} />)
        )}
      </div>
      {footer}
    </section>
  );
}
