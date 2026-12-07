import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { IconTag } from "@/components/icons";
import { Pagination } from "@/components/site/pagination";
import { PostListCard } from "@/components/site/post-list-card";
import { Sidebar } from "@/components/site/sidebar";
import { getTagBySlug, listPosts } from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { clampPage, firstParam } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tag = getTagBySlug(slug);
  if (!tag) return { title: "标签不存在" };
  return {
    title: `标签：${tag.name}`,
    description: `浏览标签 ${tag.name} 下的全部文章`,
  };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const tag = getTagBySlug(slug);
  if (!tag) notFound();

  const settings = readSettings();
  const perPage = Number(settings.posts_per_page) || 6;
  const page = clampPage(firstParam(query.page));
  const result = listPosts({ page, perPage, tagSlug: tag.slug });

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="mb-4">
        <nav className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            首页
          </Link>
          <span>/</span>
          <Link href="/tags" className="hover:text-brand">
            标签
          </Link>
          <span>/</span>
          <span className="text-ink-2">{tag.name}</span>
        </nav>
        <section className="card flex flex-wrap items-center gap-4 px-6 py-6">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#f59e0b] to-[#ea580c] text-white shadow-[0_12px_24px_-14px_rgba(234,88,12,0.9)]">
            <IconTag className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              #{tag.name}
            </h1>
            <p className="mt-1 text-xs text-muted">
              共 {result.total} 篇相关文章
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <PostListCard
          title={`包含 “${tag.name}” 的文章`}
          posts={result.items}
          footer={
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath={`/tags/${tag.slug}`}
            />
          }
          emptyTitle="该标签暂时没有文章"
          emptyDescription="换一个标签，或者回到首页看看最新内容。"
        />
        <Sidebar />
      </div>
    </div>
  );
}
