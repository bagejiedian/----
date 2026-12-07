import Link from "next/link";
import type { Metadata } from "next";
import { IconArrowUpRight, IconTag } from "@/components/icons";
import { Sidebar } from "@/components/site/sidebar";
import { listCategories, listTags } from "@/lib/queries";
import { readSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "分类",
  description: "按主题浏览全部文章分类",
};

export default function CategoriesPage() {
  const categories = listCategories();
  const tags = listTags().filter((tag) => Number(tag.count) > 0).slice(0, 18);
  const settings = readSettings();

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="mb-5">
        <nav className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            首页
          </Link>
          <span>/</span>
          <span>分类</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-ink">全部分类</h1>
        <p className="mt-2 text-sm text-muted">
          {settings.site_name} 共整理了 {categories.length} 个主题分类，按兴趣开始阅读。
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="card card-hover group relative overflow-hidden p-5"
              >
                <div
                  className="absolute right-0 top-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full opacity-10"
                  style={{ background: category.color }}
                />
                <div className="flex items-start justify-between">
                  <span
                    className="grid h-11 w-11 place-items-center rounded-xl text-white"
                    style={{
                      background: `linear-gradient(135deg, ${category.color}, ${category.color}cc)`,
                      boxShadow: `0 10px 20px -12px ${category.color}`,
                    }}
                  >
                    <IconTag className="h-5 w-5" />
                  </span>
                  <span className="rounded-md bg-surface-2 px-2 py-1 text-[11px] font-semibold text-muted">
                    {category.count ?? 0} 篇
                  </span>
                </div>
                <h2 className="mt-4 text-base font-bold text-ink transition-colors group-hover:text-brand">
                  {category.name}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-6 text-muted">
                  {category.description || "这个分类还没有简介。"}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand">
                  查看文章
                  <IconArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {tags.length > 0 && (
            <section className="card p-5">
              <div className="flex items-center gap-2">
                <IconTag className="h-4 w-4 text-brand" />
                <h2 className="text-[15px] font-bold text-ink">热门标签</h2>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    #{tag.name}
                    <span className="text-[10px] text-muted">{tag.count}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <Sidebar />
      </div>
    </div>
  );
}
