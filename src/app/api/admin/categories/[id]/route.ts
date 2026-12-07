import type { NextRequest } from "next/server";
import {
  asInt,
  asString,
  error,
  json,
  readJson,
  requireAdmin,
} from "@/lib/api";
import {
  categoryNameExists,
  categorySlugExists,
  countPostsInCategory,
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

type Context = { params: Promise<{ id: string }> };

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("分类 ID 不正确", 400);

  const current = getCategoryById(id);
  if (!current) return error("分类不存在", 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  const name = asString(body.name, 50) || current.name;
  if (categoryNameExists(name, id)) return error("该分类名称已存在", 409);

  const slug =
    slugify(asString(body.slug, 80) || name) || current.slug;
  if (categorySlugExists(slug, id)) return error("该分类别名已存在", 409);

  const description =
    body.description === undefined
      ? current.description
      : asString(body.description, 200);
  const colorRaw = asString(body.color, 20);
  const color = HEX_COLOR.test(colorRaw) ? colorRaw : current.color;
  const sortOrder = asInt(body.sortOrder) ?? current.sort_order;

  updateCategory(id, { name, slug, description, color, sortOrder });
  revalidateSite();

  return json({
    ok: true,
    category: {
      id,
      name,
      slug,
      description,
      color,
      sort_order: sortOrder,
      count: Number(current.count ?? 0),
    },
  });
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("分类 ID 不正确", 400);

  const used = countPostsInCategory(id);
  if (used > 0) {
    return error(`该分类下还有 ${used} 篇文章，请先移动或删除这些文章`, 400);
  }

  deleteCategory(id);
  revalidateSite();
  return json({ ok: true });
}
