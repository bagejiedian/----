import type { NextRequest } from "next/server";
import {
  asString,
  error,
  isEmail,
  isHttpUrl,
  json,
  readJson,
  requireAdmin,
} from "@/lib/api";
import { revalidateSite } from "@/lib/revalidate";
import { readSettings, updateSettings } from "@/lib/settings";
import type { SiteSettings } from "@/lib/types";

const TEXT_LIMITS: Partial<Record<keyof SiteSettings, number>> = {
  site_name: 60,
  site_tagline: 80,
  site_description: 300,
  site_keywords: 300,
  author_name: 40,
  author_bio: 300,
  author_avatar: 500,
  author_email: 100,
  author_github: 300,
  footer_text: 200,
  icp: 100,
  about_content: 20_000,
};

function isSafeImage(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("//") || value.startsWith("\\\\")) return false;
  if (value.startsWith("/")) return !value.includes("..");
  return isHttpUrl(value);
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  const patch: Partial<SiteSettings> = {};

  for (const [key, limit] of Object.entries(TEXT_LIMITS) as Array<
    [keyof SiteSettings, number]
  >) {
    if (typeof body[key] === "string") {
      patch[key] = asString(body[key], limit);
    }
  }

  if (patch.site_name !== undefined && patch.site_name.length < 1) {
    return error("站点名称不能为空", 400);
  }
  if (
    patch.author_email !== undefined &&
    patch.author_email &&
    !isEmail(patch.author_email)
  ) {
    return error("邮箱格式不正确", 400);
  }
  if (
    patch.author_github !== undefined &&
    patch.author_github &&
    !isHttpUrl(patch.author_github)
  ) {
    return error("GitHub 地址需要以 http(s):// 开头", 400);
  }
  if (
    patch.author_avatar !== undefined &&
    !isSafeImage(patch.author_avatar)
  ) {
    return error("头像地址格式不正确", 400);
  }

  if (body.posts_per_page !== undefined) {
    const perPage = Number(body.posts_per_page);
    if (!Number.isInteger(perPage) || perPage < 1 || perPage > 30) {
      return error("每页文章数需要在 1 到 30 之间", 400);
    }
    patch.posts_per_page = String(perPage);
  }

  if (body.comments_enabled !== undefined) {
    patch.comments_enabled = body.comments_enabled === "1" ? "1" : "0";
  }

  const settings = updateSettings(patch);
  revalidateSite();

  return json({ ok: true, settings });
}
