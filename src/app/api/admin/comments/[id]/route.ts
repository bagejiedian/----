import type { NextRequest } from "next/server";
import { error, json, readJson, requireAdmin } from "@/lib/api";
import { deleteComment, setCommentStatus } from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import type { CommentStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("评论 ID 不正确", 400);

  const body = await readJson<{ status?: string }>(request);
  const status = body?.status;
  if (status !== "pending" && status !== "approved" && status !== "rejected") {
    return error("评论状态不正确", 400);
  }

  const updated = setCommentStatus(id, status as CommentStatus);
  if (!updated) return error("评论不存在", 404);

  revalidateSite();
  return json({ ok: true, status });
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return error("评论 ID 不正确", 400);

  const deleted = deleteComment(id);
  if (!deleted) return error("评论不存在", 404);

  revalidateSite();
  return json({ ok: true });
}
