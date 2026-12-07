import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { IconArrowRight } from "@/components/icons";
import { Pagination } from "@/components/site/pagination";
import { PostListCard } from "@/components/site/post-list-card";
import { Sidebar } from "@/components/site/sidebar";
import { getCategoryBySlug, listPosts } from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { clampPage, firstParam } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "分类不存在" };
  return {
    title: `分类：${category.name}`,
    description: category.description || `浏览 ${category.name} 分类下的全部文章`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const settings = readSettings();
  const perPage = Number(settings.posts_per_page) || 6;
  const page = clampPage(firstParam(query.page));
  const result = listPosts({
    page,
    perPage,
    categorySlug: category.slug,
  });

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="mb-4">
        <nav className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            首页
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-brand">
            分类
          </Link>
          <span>/</span>
          <span className="text-ink-2">{category.name}</span>
        </nav>
        <section className="card relative overflow-hidden px-6 py-7">
          <div
            className="absolute right-0 top-0 h-40 w-40 -translate-y-16 translate-x-16 rounded-full opacity-10"
            style={{ background: category.color }}
          />
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="chip"
              style={{
                background: `${category.color}1a`,
                color: category.color,
              }}
            >
              {category.count ?? 0} 篇文章
            </span>
            <span className="text-xs text-muted">分类</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            {category.description || "这个分类还没有简介。"}
          </p>
          <Link
            href="/categories"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            查看全部分类
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <PostListCard
          title={`${category.name} 下的文章`}
          posts={result.items}
          footer={
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              basePath={`/categories/${category.slug}`}
            />
          }
          emptyTitle="该分类暂时没有文章"
          emptyDescription="作者正在努力创作，换一个分类看看吧。"
        />
        <Sidebar />
      </div>
    </div>
  );
}
