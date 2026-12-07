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
  createCategory,
} from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  const name = asString(body.name, 50);
  if ([...name].length < 1) return error("请填写分类名称", 400);
  if (categoryNameExists(name)) return error("该分类名称已存在", 409);

  const slug =
    slugify(asString(body.slug, 80) || name) ||
    `category-${Date.now().toString(36)}`;
  if (categorySlugExists(slug)) return error("该分类别名已存在", 409);

  const description = asString(body.description, 200);
  const colorRaw = asString(body.color, 20);
  const color = HEX_COLOR.test(colorRaw) ? colorRaw : "#2563eb";
  const sortOrder = asInt(body.sortOrder) ?? 0;

  const id = createCategory({ name, slug, description, color, sortOrder });
  revalidateSite();

  return json(
    {
      ok: true,
      category: {
        id,
        name,
        slug,
        description,
        color,
        sort_order: sortOrder,
        count: 0,
      },
    },
    201
  );
}
