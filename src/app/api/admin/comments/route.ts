import type { NextRequest } from "next/server";
import { json, requireAdmin } from "@/lib/api";
import {
  getCommentStatusCounts,
  listCommentsForAdmin,
} from "@/lib/queries";
import { clampPage } from "@/lib/utils";
import type { CommentStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const searchParams = request.nextUrl.searchParams;
  const statusParam = searchParams.get("status");
  const status: CommentStatus | "all" =
    statusParam === "pending" ||
    statusParam === "approved" ||
    statusParam === "rejected"
      ? statusParam
      : "all";
  const page = clampPage(searchParams.get("page"));

  const result = listCommentsForAdmin({ status, page, perPage: 10 });
  return json({ ...result, counts: getCommentStatusCounts() });
}
