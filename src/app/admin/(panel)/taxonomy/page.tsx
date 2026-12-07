import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { requireAdminPage } from "@/lib/auth";
import { listCategories, listTags } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminTaxonomyPage() {
  await requireAdminPage();
  const categories = listCategories(true);
  const tags = listTags(true);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-ink">
          分类与标签
        </h2>
        <p className="mt-1 text-sm text-muted">
          在这里统一维护文章的分类与标签，修改后前台会实时生效。
        </p>
      </div>
      <TaxonomyManager
        initialCategories={categories}
        initialTags={tags}
      />
    </div>
  );
}
