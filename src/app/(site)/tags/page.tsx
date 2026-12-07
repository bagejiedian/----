import Link from "next/link";
import type { Metadata } from "next";
import { IconTag } from "@/components/icons";
import { Sidebar } from "@/components/site/sidebar";
import { listTags } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "标签",
  description: "通过关键词标签浏览文章",
};

export default function TagsPage() {
  const tags = listTags().filter((tag) => Number(tag.count) > 0);
  const maxCount = Math.max(...tags.map((tag) => Number(tag.count) || 0), 1);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 lg:px-6">
      <div className="mb-5">
        <nav className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-brand">
            首页
          </Link>
          <span>/</span>
          <span>标签</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-ink">标签云</h1>
        <p className="mt-2 text-sm text-muted">
          共 {tags.length} 个标签，点击任意标签查看相关文章。
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
                <IconTag className="h-4 w-4" />
              </span>
              <h2 className="text-[17px] font-bold text-ink">全部标签</h2>
            </div>
            {tags.length === 0 ? (
              <p className="mt-6 text-sm text-muted">还没有任何标签。</p>
            ) : (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {tags.map((tag) => {
                  const weight = Number(tag.count) / maxCount;
                  const fontSize = 12 + weight * 4;
                  return (
                    <Link
                      key={tag.id}
                      href={`/tags/${tag.slug}`}
                      style={{ fontSize }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 font-medium text-ink-2 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                    >
                      <span className="text-muted">#</span>
                      {tag.name}
                      <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                        {tag.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-[15px] font-bold text-ink">标签使用说明</h2>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
              <li className="flex gap-2">
                <span className="text-brand">·</span>
                标签用于描述文章涉及的具体技术或主题，比分类更细。
              </li>
              <li className="flex gap-2">
                <span className="text-brand">·</span>
                标签字号越大，代表该标签下的文章越多。
              </li>
              <li className="flex gap-2">
                <span className="text-brand">·</span>
                如果你有想看的主题，欢迎在文章评论区留言。
              </li>
            </ul>
          </section>
        </div>

        <Sidebar />
      </div>
    </div>
  );
}
