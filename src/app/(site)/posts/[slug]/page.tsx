import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconEye,
  IconMessageCircle,
  IconPin,
  IconTag,
} from "@/components/icons";
import { CommentSection } from "@/components/site/comment-section";
import { TableOfContents } from "@/components/site/table-of-contents";
import { ViewTracker } from "@/components/site/view-tracker";
import { Sidebar } from "@/components/site/sidebar";
import { renderMarkdown } from "@/lib/markdown";
import {
  getAdjacentPosts,
  getApprovedComments,
  getPostBySlug,
} from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { formatDate, initials, readingTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "文章不存在" };
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags.map((tag) => tag.name),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      images: post.cover ? [{ url: post.cover }] : undefined,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const settings = readSettings();
  const comments = getApprovedComments(post.id);
  const adjacent = getAdjacentPosts(post);
  const { html, toc } = renderMarkdown(post.content);
  const minutes = readingTime(post.content);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0 space-y-5">
          <article className="card overflow-hidden">
            <div className="px-5 pt-6 sm:px-8 sm:pt-8">
              <nav className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <Link href="/" className="hover:text-brand">
                  首页
                </Link>
                <span>/</span>
                {post.category_slug ? (
                  <>
                    <Link
                      href={`/categories/${post.category_slug}`}
                      className="hover:text-brand"
                    >
                      {post.category_name}
                    </Link>
                    <span>/</span>
                  </>
                ) : null}
                <span className="truncate text-ink-2">正文</span>
              </nav>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {post.pinned === 1 && (
                  <span className="badge-pin">
                    <IconPin className="mr-1 h-3 w-3" />
                    置顶
                  </span>
                )}
                {post.category_name && (
                  <Link
                    href={`/categories/${post.category_slug}`}
                    className="chip"
                  >
                    {post.category_name}
                  </Link>
                )}
                <span className="text-xs text-muted">
                  更新于 {formatDate(post.updated_at)}
                </span>
              </div>

              <h1 className="mt-3 text-[26px] font-bold leading-9 tracking-tight text-ink sm:text-[30px] sm:leading-[1.4]">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="mt-3 border-l-2 border-brand/30 pl-3 text-sm leading-7 text-muted">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-line pb-5 text-xs text-muted">
                <span className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#60a5fa] to-[#2563eb] text-[11px] font-bold text-white">
                    {initials(settings.author_name)}
                  </span>
                  <span className="font-medium text-ink-2">
                    {settings.author_name}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <IconCalendar className="h-3.5 w-3.5" />
                  {formatDate(post.created_at)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <IconClock className="h-3.5 w-3.5" />
                  {minutes} 分钟阅读
                </span>
                <span className="inline-flex items-center gap-1">
                  <IconEye className="h-3.5 w-3.5" />
                  {post.views} 次浏览
                </span>
                <a
                  href="#comments"
                  className="inline-flex items-center gap-1 transition-colors hover:text-brand"
                >
                  <IconMessageCircle className="h-3.5 w-3.5" />
                  {comments.length} 条评论
                </a>
              </div>
            </div>

            {post.cover && (
              <div className="mt-5 overflow-hidden border-y border-line">
                <img
                  src={post.cover}
                  alt={post.title}
                  className="max-h-[440px] w-full object-cover"
                />
              </div>
            )}

            <div className="px-5 py-6 sm:px-8 sm:py-8">
              <div
                className="prose-blog"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              {post.tags.length > 0 && (
                <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-line pt-6">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                    <IconTag className="h-3.5 w-3.5" />
                    标签
                  </span>
                  {post.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/tags/${tag.slug}`}
                      className="rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-xs text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </article>

          {(adjacent.prev || adjacent.next) && (
            <nav className="grid gap-3 sm:grid-cols-2">
              {adjacent.prev && (
                <Link
                  href={`/posts/${adjacent.prev.slug}`}
                  className="card card-hover group flex items-start gap-3 p-4"
                >
                  <IconChevronLeft className="mt-1 h-4 w-4 shrink-0 text-muted" />
                  <span className="min-w-0">
                    <span className="block text-[11px] text-muted">
                      上一篇
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm font-medium leading-6 text-ink transition-colors group-hover:text-brand">
                      {adjacent.prev.title}
                    </span>
                  </span>
                </Link>
              )}
              {adjacent.next && (
                <Link
                  href={`/posts/${adjacent.next.slug}`}
                  className="card card-hover group flex items-start gap-3 p-4 sm:col-start-2"
                >
                  <span className="min-w-0 flex-1 text-right">
                    <span className="block text-[11px] text-muted">
                      下一篇
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm font-medium leading-6 text-ink transition-colors group-hover:text-brand">
                      {adjacent.next.title}
                    </span>
                  </span>
                  <IconChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted" />
                </Link>
              )}
            </nav>
          )}

          <CommentSection
            postId={post.id}
            comments={comments}
            enabled={settings.comments_enabled === "1"}
          />
        </div>

        <div className="space-y-5">
          {toc.length > 0 && (
            <section className="card overflow-hidden">
              <div className="side-card-title">
                <IconTag className="h-4 w-4" />
                文章目录
              </div>
              <div className="p-4">
                <TableOfContents toc={toc} />
              </div>
            </section>
          )}
          <Sidebar excludePostId={post.id} />
        </div>
      </div>

      <ViewTracker postId={post.id} />
    </div>
  );
}
