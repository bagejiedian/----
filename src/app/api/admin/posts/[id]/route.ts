import type { NextRequest } from "next/server";
import {
  asBoolean,
  error,
  json,
  readJson,
  requireAdmin,
} from "@/lib/api";
import { parsePostPayload } from "@/lib/post-payload";
import {
  deletePost,
  getPostById,
  setPostPinned,
  setPostStatus,
  updatePost,
} from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";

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
  if (!id) return error("文章 ID 不正确", 400);
  if (!getPostById(id)) return error("文章不存在", 404);

  const body = await readJson<unknown>(request);
  const parsed = parsePostPayload(body, id);
  if ("error" in parsed) return error(parsed.error, 400);

  updatePost(id, parsed.input);
  revalidateSite();

  return json({ ok: true, id, slug: parsed.input.slug });
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("文章 ID 不正确", 400);
  if (!getPostById(id)) return error("文章不存在", 404);

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  let changed = false;
  if (typeof body.status === "string") {
    if (body.status !== "published" && body.status !== "draft") {
      return error("文章状态不正确", 400);
    }
    setPostStatus(id, body.status);
    changed = true;
  }
  if (body.pinned !== undefined) {
    setPostPinned(id, asBoolean(body.pinned));
    changed = true;
  }
  if (!changed) return error("没有需要更新的字段", 400);

  revalidateSite();
  return json({ ok: true });
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("文章 ID 不正确", 400);

  const deleted = deletePost(id);
  if (!deleted) return error("文章不存在", 404);

  revalidateSite();
  return json({ ok: true });
}
