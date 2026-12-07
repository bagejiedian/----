import Link from "next/link";
import type { Metadata } from "next";
import { IconSearch } from "@/components/icons";
import { Pagination } from "@/components/site/pagination";
import { PostListCard } from "@/components/site/post-list-card";
import { SearchForm } from "@/components/site/search-form";
import { Sidebar } from "@/components/site/sidebar";
import { listPosts } from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { clampPage, firstParam } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "搜索",
  description: "搜索博客文章",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const page = clampPage(firstParam(params.page));
  const settings = readSettings();
  const perPage = Number(settings.posts_per_page) || 6;

  const result = q
    ? listPosts({ page, perPage, q })
    : { items: [], total: 0, page: 1, perPage, totalPages: 1 };

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="mb-5">
        <nav className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            首页
          </Link>
          <span>/</span>
          <span>搜索</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-ink">搜索文章</h1>
        <p className="mt-2 text-sm text-muted">
          输入标题、摘要或正文中的关键词进行检索。
        </p>
        <div className="mt-4 max-w-xl">
          <SearchForm defaultValue={q} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {q ? (
          <PostListCard
            title={
              <span>
                搜索：
                <span className="text-brand">{q}</span>
                <span className="ml-2 text-sm font-normal text-muted">
                  （{result.total} 条结果）
                </span>
              </span>
            }
            posts={result.items}
            footer={
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/search"
                params={{ q }}
              />
            }
            emptyTitle="没有找到相关文章"
            emptyDescription="试试更换关键词，或者浏览分类与标签。"
          />
        ) : (
          <section className="card px-6 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-muted">
              <IconSearch className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-semibold text-ink">
              开始搜索你感兴趣的内容
            </p>
            <p className="mt-1 text-xs text-muted">
              例如：Next.js、SQLite、Docker、性能优化
            </p>
          </section>
        )}
        <Sidebar />
      </div>
    </div>
  );
}
