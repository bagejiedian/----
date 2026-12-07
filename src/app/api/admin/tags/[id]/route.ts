import type { NextRequest } from "next/server";
import {
  asString,
  error,
  json,
  readJson,
  requireAdmin,
} from "@/lib/api";
import {
  deleteTag,
  getTagById,
  tagNameExists,
  tagSlugExists,
  updateTag,
} from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

type Context = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("标签 ID 不正确", 400);

  const current = getTagById(id);
  if (!current) return error("标签不存在", 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  const name = asString(body.name, 50) || current.name;
  if (tagNameExists(name, id)) return error("该标签已存在", 409);

  const slug = slugify(asString(body.slug, 80) || name) || current.slug;
  if (tagSlugExists(slug, id)) return error("该标签别名已存在", 409);

  updateTag(id, { name, slug });
  revalidateSite();

  return json({
    ok: true,
    tag: { id, name, slug, count: Number(current.count ?? 0) },
  });
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("标签 ID 不正确", 400);

  deleteTag(id);
  revalidateSite();
  return json({ ok: true });
}
