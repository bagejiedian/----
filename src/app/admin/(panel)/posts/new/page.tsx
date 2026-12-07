import { PostForm } from "@/components/admin/post-form";
import { listCategories, listTags } from "@/lib/queries";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  await requireAdminPage();
  const categories = listCategories(true);
  const tags = listTags(true);

  return (
    <PostForm mode="create" categories={categories} allTags={tags} />
  );
}
