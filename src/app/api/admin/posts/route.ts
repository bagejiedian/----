import type { NextRequest } from "next/server";
import { error, json, readJson, requireAdmin } from "@/lib/api";
import { parsePostPayload } from "@/lib/post-payload";
import { createPost, listPosts } from "@/lib/queries";
import { revalidateSite } from "@/lib/revalidate";
import { clampPage } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const searchParams = request.nextUrl.searchParams;
  const page = clampPage(searchParams.get("page"));
  const statusParam = searchParams.get("status");
  const status =
    statusParam === "published" || statusParam === "draft"
      ? statusParam
      : undefined;
  const q = (searchParams.get("q") || "").trim().slice(0, 100);
  const categoryIdRaw = Number(searchParams.get("category"));
  const categoryId =
    Number.isFinite(categoryIdRaw) && categoryIdRaw > 0
      ? categoryIdRaw
      : undefined;

  const result = listPosts({
    includeDrafts: true,
    admin: true,
    page,
    perPage: 10,
    status,
    q,
    categoryId,
  });

  return json(result);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<unknown>(request);
  const parsed = parsePostPayload(body);
  if ("error" in parsed) return error(parsed.error, 400);

  const id = createPost(parsed.input);
  revalidateSite();

  return json({ ok: true, id, slug: parsed.input.slug }, 201);
}
