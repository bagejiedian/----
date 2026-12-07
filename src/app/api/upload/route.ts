import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";
import { error, json, requireAdmin } from "@/lib/api";

const MAX_SIZE = 5 * 1024 * 1024;

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// 各格式完成魔数校验所需的最小字节数
const MIN_BYTES: Record<string, number> = {
  jpg: 2,
  png: 4,
  gif: 3,
  // RIFF(4) + size(4) + WEBP(4)，且 "WEBP" 位于偏移 8~11
  webp: 12,
};

function matchesMagic(buffer: Buffer, ext: string): boolean {
  const min = MIN_BYTES[ext];
  if (!min || buffer.length < min) return false;

  if (ext === "jpg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8;
  }
  if (ext === "png") {
    return buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  }
  if (ext === "gif") {
    return buffer.subarray(0, 3).toString("ascii") === "GIF";
  }
  if (ext === "webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return error("上传数据格式不正确", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return error("请选择要上传的图片", 400);
  if (file.size <= 0) return error("文件内容为空", 400);
  if (file.size > MAX_SIZE) return error("图片大小不能超过 5MB", 400);

  const ext = MIME_EXT[file.type];
  if (!ext) return error("仅支持 JPG、PNG、WebP、GIF 格式的图片", 400);

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMagic(buffer, ext)) {
    return error("文件内容与图片类型不匹配", 400);
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });

  const filename = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(uploadDir, filename), buffer);

  return json({ ok: true, url: `/uploads/${filename}` }, 201);
}
