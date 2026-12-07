import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { requireAdminPage } from "@/lib/auth";
import {
  getPostById,
  getPostTagIds,
  listCategories,
  listTags,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const post = getPostById(id);
  if (!post) notFound();

  const categories = listCategories(true);
  const tags = listTags(true);
  const tagIds = getPostTagIds(id);

  return (
    <PostForm
      mode="edit"
      post={post}
      initialTagIds={tagIds}
      categories={categories}
      allTags={tags}
    />
  );
}
