import Link from "next/link";
import { IconPlus } from "@/components/icons";
import { PostsManager } from "@/components/admin/posts-manager";
import { listCategories, listPosts } from "@/lib/queries";
import { requireAdminPage } from "@/lib/auth";
import { clampPage, firstParam } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const q = firstParam(params.q).trim();
  const statusRaw = firstParam(params.status);
  const status =
    statusRaw === "published" || statusRaw === "draft" ? statusRaw : "";
  const categoryRaw = firstParam(params.category);
  const categoryId = Number(categoryRaw);
  const page = clampPage(firstParam(params.page));

  const categories = listCategories(true);
  const result = listPosts({
    includeDrafts: true,
    admin: true,
    page,
    perPage: 10,
    q: q || undefined,
    status: status || undefined,
    categoryId:
      Number.isInteger(categoryId) && categoryId > 0 ? categoryId : undefined,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink">
            全部文章
          </h2>
          <p className="mt-1 text-sm text-muted">
            共 {result.total} 篇文章，支持搜索、筛选、置顶与状态切换。
          </p>
        </div>
        <Link href="/admin/posts/new" className="btn btn-primary">
          <IconPlus className="h-4 w-4" />
          写文章
        </Link>
      </div>

      <PostsManager
        initial={result}
        categories={categories}
        filters={{ q, status, category: categoryRaw }}
      />
    </div>
  );
}
