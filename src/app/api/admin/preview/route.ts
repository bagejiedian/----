import type { NextRequest } from "next/server";
import { error, json, readJson, requireAdmin } from "@/lib/api";
import { renderMarkdown } from "@/lib/markdown";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<{ content?: string }>(request);
  const content =
    typeof body?.content === "string" ? body.content.slice(0, 100_000) : "";
  if (!content.trim()) return error("没有可预览的内容", 400);

  return json({ html: renderMarkdown(content).html });
}
