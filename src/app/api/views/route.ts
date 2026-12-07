import type { NextRequest } from "next/server";
import {
  asInt,
  error,
  getClientIp,
  isSameOrigin,
  json,
  rateLimit,
  readJson,
} from "@/lib/api";
import { recordView } from "@/lib/queries";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return error("请求来源不合法", 403);

  const ip = getClientIp(request);
  if (!rateLimit(`view:${ip}`, 120, 60 * 1000)) {
    return json({ ok: true });
  }

  const body = await readJson<{ postId?: unknown }>(request);
  const postId = asInt(body?.postId);
  if (!postId || postId <= 0) return error("参数不正确", 400);

  recordView(postId);
  return json({ ok: true });
}
