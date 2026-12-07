import type { NextRequest } from "next/server";
import { error, json, readJson, requireAdmin } from "@/lib/api";
import { changePassword } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const body = await readJson<{
    currentPassword?: string;
    newPassword?: string;
  }>(request);

  const currentPassword =
    typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword =
    typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword || !newPassword) {
    return error("请填写当前密码与新密码", 400);
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    return error("新密码长度需要在 8-72 个字符之间", 400);
  }
  if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return error("新密码需要同时包含字母和数字", 400);
  }
  if (newPassword === currentPassword) {
    return error("新密码不能与当前密码相同", 400);
  }

  const ok = await changePassword(auth.admin.id, currentPassword, newPassword);
  if (!ok) return error("当前密码不正确", 400);

  return json({ ok: true, message: "密码已更新，其他设备的登录已失效" });
}
