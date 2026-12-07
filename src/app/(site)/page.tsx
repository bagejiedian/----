import Link from "next/link";
import { CategoryTiles } from "@/components/site/category-tiles";
import { Pagination } from "@/components/site/pagination";
import { PostListCard } from "@/components/site/post-list-card";
import { QuickNav } from "@/components/site/quick-nav";
import { Sidebar } from "@/components/site/sidebar";
import { listCategories, listPosts } from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { clampPage, cn, firstParam } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "latest", label: "最新", href: "/" },
  { key: "popular", label: "浏览", href: "/?sort=popular" },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sort = firstParam(params.sort) === "popular" ? "popular" : "latest";
  const page = clampPage(firstParam(params.page));
  const settings = readSettings();
  const perPage = Number(settings.posts_per_page) || 6;

  const categories = listCategories();
  const result = listPosts({ page, perPage, sort });

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="space-y-5">
        <QuickNav categories={categories} />
        <CategoryTiles categories={categories} />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <PostListCard
            title="最新文章"
            posts={result.items}
            headerRight={
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-muted sm:inline">
                  共 {result.total} 篇
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-surface-2 p-1">
                  {TABS.map((tab) => (
                    <Link
                      key={tab.key}
                      href={tab.href}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                        sort === tab.key
                          ? "bg-surface text-ink shadow-sm"
                          : "text-muted hover:text-ink"
                      )}
                    >
                      {tab.label}
                    </Link>
                  ))}
                </div>
              </div>
            }
            footer={
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/"
                params={{
                  sort: sort === "popular" ? "popular" : undefined,
                }}
              />
            }
          />
          <Sidebar />
        </div>
      </div>
    </div>
  );
}
