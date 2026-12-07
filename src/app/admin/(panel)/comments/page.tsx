import { CommentsManager } from "@/components/admin/comments-manager";
import { requireAdminPage } from "@/lib/auth";
import {
  getCommentStatusCounts,
  listCommentsForAdmin,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminCommentsPage() {
  await requireAdminPage();
  const initial = listCommentsForAdmin({ status: "all", page: 1, perPage: 10 });
  const counts = getCommentStatusCounts();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-ink">评论审核</h2>
        <p className="mt-1 text-sm text-muted">
          新评论默认处于待审核状态，通过后才会展示在文章页面。
        </p>
      </div>
      <CommentsManager initial={initial} initialCounts={counts} />
    </div>
  );
}
