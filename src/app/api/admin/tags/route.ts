import type { NextRequest } from "next/server";
import {
  asString,
  error,
  json,
  readJson,
  requireAdmin,
} from "@/lib/api";
import { createTag, tagNameExists, tagSlugExists } from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  const name = asString(body.name, 50);
  if ([...name].length < 1) return error("请填写标签名称", 400);
  if (tagNameExists(name)) return error("该标签已存在", 409);

  const slug =
    slugify(asString(body.slug, 80) || name) ||
    `tag-${Date.now().toString(36)}`;
  if (tagSlugExists(slug)) return error("该标签别名已存在", 409);

  const id = createTag({ name, slug });
  revalidateSite();

  return json({ ok: true, tag: { id, name, slug, count: 0 } }, 201);
}
