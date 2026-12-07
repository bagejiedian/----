import type { NextRequest } from "next/server";
import { error, isSameOrigin, json } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return error("请求来源不合法", 403);
  await destroySession();
  return json({ ok: true });
}
