import type { NextRequest } from "next/server";
import {
  asString,
  error,
  getClientIp,
  isSameOrigin,
  json,
  rateLimit,
  readJson,
} from "@/lib/api";
import { createSession, verifyLogin } from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return error("请求来源不合法", 403);

  const ip = getClientIp(request);
  if (!rateLimit(`login:${ip}`, 8, 10 * 60 * 1000)) {
    return error("尝试次数过多，请 10 分钟后再试", 429);
  }

  const body = await readJson<{ username?: string; password?: string }>(request);
  const username = asString(body?.username, 50);
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || password.length < 6) {
    return error("请输入用户名和密码", 400);
  }

  const admin = await verifyLogin(username, password);
  if (!admin) {
    return error("用户名或密码错误", 401);
  }

  await createSession(admin.id);
  return json({
    ok: true,
    admin: {
      id: admin.id,
      username: admin.username,
      display_name: admin.display_name,
    },
  });
}
