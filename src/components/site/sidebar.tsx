import Link from "next/link";
import {
  IconArrowRight,
  IconFlame,
  IconGithub,
  IconMail,
  IconSearch,
  IconTag,
  IconUser,
} from "@/components/icons";
import { SearchForm } from "@/components/site/search-form";
import { getHotPosts, listTags } from "@/lib/queries";
import { readSettings } from "@/lib/settings";
import { formatDate, initials } from "@/lib/utils";

const RANK_STYLES = [
  "bg-[#ff5c3d] text-white",
  "bg-[#ff9f1a] text-white",
  "bg-[#ffc53d] text-white",
  "bg-surface-3 text-muted",
  "bg-surface-3 text-muted",
];

export function Sidebar({ excludePostId }: { excludePostId?: number }) {
  const settings = readSettings();
  const hotPosts = getHotPosts(5, excludePostId);
  const tags = listTags()
    .filter((tag) => Number(tag.count) > 0)
    .slice(0, 16);

  return (
    <aside className="space-y-5">
      <section className="card overflow-hidden">
        <div className="side-card-title">
          <IconSearch className="h-4 w-4" />
          搜索
        </div>
        <div className="p-4">
          <SearchForm />
          <p className="mt-2.5 text-xs text-muted">
            输入标题或关键词，快速找到你想看的内容。
          </p>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="side-card-title">
          <IconFlame className="h-4 w-4" />
          热门文章
        </div>
        <div className="space-y-1 p-3">
          {hotPosts.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted">
              暂无热门文章
            </p>
          ) : (
            hotPosts.map((post, index) => (
              <Link
                key={post.id}
                href={`/posts/${post.slug}`}
                className="group flex gap-2.5 rounded-lg p-2 transition-colors hover:bg-surface-2"
              >
                <span
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] font-bold ${
                    RANK_STYLES[index] ?? RANK_STYLES[4]
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 text-[13px] font-medium leading-5 text-ink-2 transition-colors group-hover:text-brand">
                    {post.title}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                    <span>{formatDate(post.created_at)}</span>
                    {post.category_name && (
                      <>
                        <span>·</span>
                        <span>{post.category_name}</span>
                      </>
                    )}
                  </span>
                </span>
              </Link>
            ))
          )}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="side-card-title">
          <IconTag className="h-4 w-4" />
          热门标签
        </div>
        <div className="flex flex-wrap gap-2 p-4">
          {tags.length === 0 ? (
            <p className="text-xs text-muted">暂无标签</p>
          ) : (
            tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-xs text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
              >
                <span className="text-muted">#</span>
                {tag.name}
              </Link>
            ))
          )}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="side-card-title">
          <IconUser className="h-4 w-4" />
          关于我
        </div>
        <div className="px-4 pb-5 pt-4 text-center">
          <div className="mx-auto h-16 w-16 overflow-hidden rounded-full border-2 border-surface-3 bg-gradient-to-br from-[#60a5fa] to-[#2563eb]">
            {settings.author_avatar ? (
              <img
                src={settings.author_avatar}
                alt={settings.author_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="grid h-full w-full place-items-center text-xl font-bold text-white">
                {initials(settings.author_name)}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">
            {settings.author_name}
          </p>
          <p className="mt-2 text-xs leading-6 text-muted">
            {settings.author_bio}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <a
              href={settings.author_github || "#"}
              target="_blank"
              rel="noreferrer noopener"
              className="grid h-8 w-8 place-items-center rounded-lg bg-surface-2 text-ink-2 transition-colors hover:text-brand"
              aria-label="GitHub"
            >
              <IconGithub className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${settings.author_email}`}
              className="grid h-8 w-8 place-items-center rounded-lg bg-surface-2 text-ink-2 transition-colors hover:text-brand"
              aria-label="邮箱"
            >
              <IconMail className="h-4 w-4" />
            </a>
          </div>
          <Link
            href="/about"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            了解更多
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </aside>
  );
}
