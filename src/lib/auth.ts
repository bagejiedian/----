import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";
import { hashPassword, verifyPassword } from "./password";
import type { AdminUser } from "./types";

export const SESSION_COOKIE = "blog_session";
const SESSION_DAYS = 7;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function verifyLogin(
  username: string,
  password: string
): Promise<AdminUser | null> {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, username, password_hash, display_name FROM admins WHERE username = ?"
    )
    .get(username) as
    | {
        id: number;
        username: string;
        password_hash: string;
        display_name: string;
      }
    | undefined;

  if (!row) return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return {
    id: Number(row.id),
    username: row.username,
    display_name: row.display_name,
  };
}

export async function createSession(adminId: number): Promise<void> {
  const db = getDb();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  const token = randomBytes(32).toString("hex");

  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now.toISOString());
  db.prepare(
    "INSERT INTO sessions (id, token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(
    randomBytes(16).toString("hex"),
    hashToken(token),
    adminId,
    expiresAt.toISOString(),
    now.toISOString()
  );

  const forwardedProto = (await headers()).get("x-forwarded-proto");
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: forwardedProto === "https",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb()
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .run(hashToken(token));
  }
  store.delete(SESSION_COOKIE);
}

/**
 * 修改管理员密码，并注销该账号的其他登录会话
 */
export async function changePassword(
  adminId: number,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  const db = getDb();
  const row = db
    .prepare("SELECT password_hash FROM admins WHERE id = ?")
    .get(adminId) as { password_hash: string } | undefined;
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    return false;
  }

  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
    hashPassword(newPassword),
    adminId
  );

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    db.prepare(
      "DELETE FROM sessions WHERE admin_id = ? AND token_hash <> ?"
    ).run(adminId, hashToken(token));
  } else {
    db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(adminId);
  }
  return true;
}

export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = getDb()
    .prepare(
      `SELECT a.id, a.username, a.display_name
       FROM sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(hashToken(token), new Date().toISOString()) as
    | { id: number; username: string; display_name: string }
    | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    username: row.username,
    display_name: row.display_name,
  };
});

export async function requireAdminPage(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
