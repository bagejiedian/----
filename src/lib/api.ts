import { NextResponse } from "next/server";
import { getCurrentAdmin } from "./auth";
import type { AdminUser } from "./types";

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function error(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return (request.headers.get("x-real-ip") || "unknown").slice(0, 64);
}

/**
 * 简易同源校验：存在 Origin 头时必须与当前 Host 一致，配合 SameSite Cookie 防御 CSRF
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function requireAdmin(
  request: Request
): Promise<{ admin: AdminUser } | { response: NextResponse }> {
  if (!isSameOrigin(request)) {
    return { response: error("请求来源不合法", 403) };
  }
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { response: error("未登录或登录状态已过期", 401) };
  }
  return { admin };
}

const globalForRate = globalThis as unknown as {
  __rateBuckets?: Map<string, { count: number; resetAt: number }>;
};

function getBuckets(): Map<string, { count: number; resetAt: number }> {
  if (!globalForRate.__rateBuckets) {
    globalForRate.__rateBuckets = new Map();
  }
  return globalForRate.__rateBuckets;
}

/**
 * 内存滑动窗口限流，单机部署足够使用
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const buckets = getBuckets();
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt < now) buckets.delete(bucketKey);
    }
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function asString(value: unknown, maxLength = 5000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function asInt(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.floor(num);
}

export function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function isHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
