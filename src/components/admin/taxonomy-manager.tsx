"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconCheckCircle,
  IconLoader,
  IconPencil,
  IconPlus,
  IconTrash,
  IconX,
} from "@/components/icons";
import type { Category, Tag } from "@/lib/types";
import { slugify } from "@/lib/utils";

export function TaxonomyManager({
  initialCategories,
  initialTags,
}: {
  initialCategories: Category[];
  initialTags: Tag[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [tags, setTags] = useState(initialTags);
  const [newCategory, setNewCategory] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#2563eb");
  const [newTag, setNewTag] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  function fail(error: unknown) {
    setMessage({
      type: "error",
      text: error instanceof Error ? error.message : "操作失败",
    });
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newCategory.trim()) return;
    setBusy("add-category");
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategory.trim(),
          slug: slugify(newCategory),
          color: newCategoryColor,
          sortOrder: categories.length + 1,
        }),
      });
      const data = (await response.json()) as {
        category?: Category;
        error?: string;
      };
      if (!response.ok || !data.category) {
        throw new Error(data.error || "添加失败");
      }
      setCategories((current) =>
        [...current, data.category as Category].sort(
          (a, b) => a.sort_order - b.sort_order
        )
      );
      setNewCategory("");
      setMessage({ type: "success", text: "分类已添加" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCategory) return;
    setBusy(`category-${editingCategory.id}`);
    try {
      const response = await fetch(
        `/api/admin/categories/${editingCategory.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editingCategory.name,
            slug: editingCategory.slug,
            description: editingCategory.description,
            color: editingCategory.color,
            sortOrder: editingCategory.sort_order,
          }),
        }
      );
      const data = (await response.json()) as {
        category?: Category;
        error?: string;
      };
      if (!response.ok || !data.category) {
        throw new Error(data.error || "保存失败");
      }
      setCategories((current) =>
        current
          .map((item) =>
            item.id === editingCategory.id
              ? { ...item, ...(data.category as Category) }
              : item
          )
          .sort((a, b) => a.sort_order - b.sort_order)
      );
      setEditingCategory(null);
      setMessage({ type: "success", text: "分类已更新" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function removeCategory(category: Category) {
    if (!window.confirm(`确定删除分类「${category.name}」吗？`)) return;
    setBusy(`category-${category.id}`);
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "删除失败");
      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      );
      setMessage({ type: "success", text: "分类已删除" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function addTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTag.trim()) return;
    setBusy("add-tag");
    try {
      const response = await fetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTag.trim(), slug: slugify(newTag) }),
      });
      const data = (await response.json()) as { tag?: Tag; error?: string };
      if (!response.ok || !data.tag) {
        throw new Error(data.error || "添加失败");
      }
      setTags((current) => [...current, data.tag as Tag]);
      setNewTag("");
      setMessage({ type: "success", text: "标签已添加" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function saveTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingTag) return;
    setBusy(`tag-${editingTag.id}`);
    try {
      const response = await fetch(`/api/admin/tags/${editingTag.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingTag.name,
          slug: editingTag.slug,
        }),
      });
      const data = (await response.json()) as {
        tag?: Tag;
        error?: string;
      };
      if (!response.ok || !data.tag) {
        throw new Error(data.error || "保存失败");
      }
      setTags((current) =>
        current.map((item) =>
          item.id === editingTag.id
            ? { ...item, ...(data.tag as Tag) }
            : item
        )
      );
      setEditingTag(null);
      setMessage({ type: "success", text: "标签已更新" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  async function removeTag(tag: Tag) {
    if (!window.confirm(`确定删除标签「${tag.name}」吗？相关文章的标签关联也会移除。`)) {
      return;
    }
    setBusy(`tag-${tag.id}`);
    try {
      const response = await fetch(`/api/admin/tags/${tag.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "删除失败");
      setTags((current) => current.filter((item) => item.id !== tag.id));
      setMessage({ type: "success", text: "标签已删除" });
    } catch (error) {
      fail(error);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "border-red-200 bg-red-50 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <IconAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-ink">分类管理</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                共 {categories.length} 个分类
              </p>
            </div>
          </div>

          <form
            onSubmit={addCategory}
            className="flex flex-wrap items-center gap-2 border-b border-line bg-surface-2/50 p-3.5"
          >
            <input
              value={newCategory}
              onChange={(event) => setNewCategory(event.target.value)}
              placeholder="新分类名称"
              className="input h-9 min-w-[140px] flex-1"
            />
            <input
              type="color"
              value={newCategoryColor}
              onChange={(event) => setNewCategoryColor(event.target.value)}
              aria-label="分类颜色"
              className="h-9 w-10 cursor-pointer rounded-lg border border-line bg-surface p-1"
            />
            <button
              type="submit"
              disabled={busy === "add-category"}
              className="btn btn-primary h-9 text-xs"
            >
              {busy === "add-category" ? (
                <IconLoader className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <IconPlus className="h-3.5 w-3.5" />
              )}
              添加
            </button>
          </form>

          <ul className="divide-y divide-line">
            {categories.length === 0 ? (
              <li className="px-5 py-10 text-center text-xs text-muted">
                还没有分类
              </li>
            ) : (
              categories.map((category) => {
                const isEditing = editingCategory?.id === category.id;
                return (
                  <li key={category.id} className="px-4 py-3">
                    {isEditing ? (
                      <form onSubmit={saveCategory} className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            value={editingCategory.name}
                            onChange={(event) =>
                              setEditingCategory({
                                ...editingCategory,
                                name: event.target.value,
                              })
                            }
                            className="input h-8 min-w-[120px] flex-1 text-xs"
                            aria-label="分类名称"
                          />
                          <input
                            value={editingCategory.slug}
                            onChange={(event) =>
                              setEditingCategory({
                                ...editingCategory,
                                slug: event.target.value,
                              })
                            }
                            className="input h-8 min-w-[100px] flex-1 text-xs"
                            aria-label="分类别名"
                          />
                          <input
                            type="color"
                            value={editingCategory.color}
                            onChange={(event) =>
                              setEditingCategory({
                                ...editingCategory,
                                color: event.target.value,
                              })
                            }
                            aria-label="分类颜色"
                            className="h-8 w-9 cursor-pointer rounded-md border border-line bg-surface p-0.5"
                          />
                          <input
                            type="number"
                            value={editingCategory.sort_order}
                            onChange={(event) =>
                              setEditingCategory({
                                ...editingCategory,
                                sort_order: Number(event.target.value),
                              })
                            }
                            aria-label="排序"
                            className="input h-8 w-16 text-xs"
                          />
                        </div>
                        <input
                          value={editingCategory.description}
                          onChange={(event) =>
                            setEditingCategory({
                              ...editingCategory,
                              description: event.target.value,
                            })
                          }
                          placeholder="分类描述"
                          aria-label="分类描述"
                          className="input h-8 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingCategory(null)}
                            className="btn btn-ghost h-8 text-xs"
                          >
                            取消
                          </button>
                          <button
                            type="submit"
                            disabled={busy === `category-${category.id}`}
                            className="btn btn-primary h-8 text-xs"
                          >
                            {busy === `category-${category.id}` ? (
                              <IconLoader className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <IconCheck className="h-3.5 w-3.5" />
                            )}
                            保存
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ background: category.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink">
                            {category.name}
                          </p>
                          <p className="truncate text-[10px] text-muted">
                            /{category.slug} · {category.count ?? 0} 篇文章
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(category)}
                          className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-brand"
                          title="编辑"
                        >
                          <IconPencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCategory(category)}
                          disabled={busy === `category-${category.id}`}
                          className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                          title="删除"
                        >
                          {busy === `category-${category.id}` ? (
                            <IconLoader className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <IconTrash className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
          <p className="border-t border-line bg-surface-2/50 px-5 py-2.5 text-[11px] text-muted">
            删除分类前，请先移动该分类下的文章。
          </p>
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-ink">标签管理</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                共 {tags.length} 个标签
              </p>
            </div>
          </div>

          <form
            onSubmit={addTag}
            className="flex items-center gap-2 border-b border-line bg-surface-2/50 p-3.5"
          >
            <input
              value={newTag}
              onChange={(event) => setNewTag(event.target.value)}
              placeholder="新标签名称，如 Next.js"
              className="input h-9 min-w-[140px] flex-1"
            />
            <button
              type="submit"
              disabled={busy === "add-tag"}
              className="btn btn-primary h-9 text-xs"
            >
              {busy === "add-tag" ? (
                <IconLoader className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <IconPlus className="h-3.5 w-3.5" />
              )}
              添加
            </button>
          </form>

          <ul className="divide-y divide-line">
            {tags.length === 0 ? (
              <li className="px-5 py-10 text-center text-xs text-muted">
                还没有标签
              </li>
            ) : (
              tags.map((tag) => {
                const isEditing = editingTag?.id === tag.id;
                return (
                  <li key={tag.id} className="px-4 py-2.5">
                    {isEditing ? (
                      <form
                        onSubmit={saveTag}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          value={editingTag.name}
                          onChange={(event) =>
                            setEditingTag({
                              ...editingTag,
                              name: event.target.value,
                            })
                          }
                          className="input h-8 min-w-[110px] flex-1 text-xs"
                          aria-label="标签名称"
                        />
                        <input
                          value={editingTag.slug}
                          onChange={(event) =>
                            setEditingTag({
                              ...editingTag,
                              slug: event.target.value,
                            })
                          }
                          className="input h-8 min-w-[100px] flex-1 text-xs"
                          aria-label="标签别名"
                        />
                        <button
                          type="button"
                          onClick={() => setEditingTag(null)}
                          className="grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-2"
                          aria-label="取消"
                        >
                          <IconX className="h-4 w-4" />
                        </button>
                        <button
                          type="submit"
                          disabled={busy === `tag-${tag.id}`}
                          className="btn btn-primary h-8 px-2.5 text-xs"
                        >
                          {busy === `tag-${tag.id}` ? (
                            <IconLoader className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <IconCheck className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="rounded-md bg-surface-2 px-2 py-1 text-[11px] font-medium text-ink-2">
                          #{tag.name}
                        </span>
                        <span className="text-[10px] text-muted">
                          /{tag.slug} · {tag.count ?? 0} 篇
                        </span>
                        <div className="ml-auto flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingTag(tag)}
                            className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-brand"
                            title="编辑"
                          >
                            <IconPencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            disabled={busy === `tag-${tag.id}`}
                            className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                            title="删除"
                          >
                            {busy === `tag-${tag.id}` ? (
                              <IconLoader className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <IconTrash className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
          <p className="border-t border-line bg-surface-2/50 px-5 py-2.5 text-[11px] text-muted">
            删除标签会同时解除文章与该标签的关联，不影响文章内容。
          </p>
        </section>
      </div>
    </div>
  );
}
