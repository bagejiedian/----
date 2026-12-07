import Link from "next/link";
import { IconEye, IconMessageCircle, IconPin, IconUser } from "@/components/icons";
import type { PostSummary } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function PostRow({ post }: { post: PostSummary }) {
  return (
    <article className="group flex gap-4 border-b border-line py-4 last:border-0">
      <Link
        href={`/posts/${post.slug}`}
        className="relative h-[76px] w-[108px] shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2 sm:h-[80px] sm:w-[118px]"
      >
        {post.cover ? (
          <img
            src={post.cover}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-brand/90 to-[#1e3a8a] text-lg font-bold text-white">
            {post.title.slice(0, 1)}
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          {post.pinned === 1 && (
            <span className="badge-pin mt-0.5 shrink-0">
              <IconPin className="mr-0.5 h-3 w-3" />
              置顶
            </span>
          )}
          <Link
            href={`/posts/${post.slug}`}
            className="line-clamp-2 text-[15px] font-semibold leading-6 text-ink transition-colors group-hover:text-brand sm:text-[15.5px]"
          >
            {post.title}
          </Link>
        </div>

        {post.excerpt && (
          <p className="mt-1 hidden truncate text-[13px] text-muted sm:block">
            {post.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center gap-3 pt-2 text-xs text-muted">
          {post.category_name ? (
            <Link
              href={`/categories/${post.category_slug}`}
              className="font-medium text-brand/90 transition-colors hover:text-brand"
            >
              {post.category_name}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1">
              <IconUser className="h-3.5 w-3.5" />
              未分类
            </span>
          )}
          <span>{formatDate(post.created_at)}</span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <IconEye className="h-3.5 w-3.5" />
            {post.views}
          </span>
          <span className="ml-auto inline-flex items-center gap-1">
            <IconMessageCircle className="h-3.5 w-3.5" />
            {post.comment_count}
          </span>
        </div>
      </div>
    </article>
  );
}
