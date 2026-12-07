import type { NextRequest } from "next/server";
import {
  asInt,
  asString,
  error,
  getClientIp,
  isEmail,
  isSameOrigin,
  json,
  rateLimit,
  readJson,
} from "@/lib/api";
import { insertComment, postExists } from "@/lib/queries";
import { readSettings } from "@/lib/settings";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return error("请求来源不合法", 403);

  const settings = readSettings();
  if (settings.comments_enabled !== "1") {
    return error("评论功能已关闭", 403);
  }

  const ip = getClientIp(request);
  if (!rateLimit(`comment:${ip}`, 5, 60 * 1000)) {
    return error("评论太频繁了，请稍后再试", 429);
  }

  const body = await readJson<Record<string, unknown>>(request);
  if (!body) return error("请求数据格式不正确", 400);

  // 蜜罐字段：正常用户不会填写
  if (asString(body.website, 200)) {
    return json({
      ok: true,
      message: "评论已提交，审核通过后会展示在下方。",
    });
  }

  const postId = asInt(body.postId);
  const nickname = asString(body.nickname, 30);
  const email = asString(body.email, 100);
  const content = asString(body.content, 1000);

  if (!postId || !postExists(postId)) {
    return error("文章不存在或已下线", 404);
  }
  if ([...nickname].length < 2) {
    return error("昵称至少需要 2 个字符", 400);
  }
  if (email && !isEmail(email)) {
    return error("邮箱格式不正确", 400);
  }
  if ([...content].length < 2) {
    return error("评论内容至少需要 2 个字符", 400);
  }

  insertComment({
    postId,
    nickname,
    email,
    content,
    ip,
    userAgent: (request.headers.get("user-agent") || "").slice(0, 300),
  });

  return json({
    ok: true,
    message: "评论已提交，审核通过后会展示在下方。",
  });
}
