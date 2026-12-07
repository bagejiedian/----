import { asBoolean, asInt, asString } from "./api";
import {
  categoryExists,
  listTags,
  slugExists,
  type PostInput,
} from "./queries";
import { slugify, truncate } from "./utils";

function deriveExcerpt(content: string): string {
  const plain = content
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return truncate(plain, 160);
}

function isSafeCover(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("//") || value.startsWith("\\\\")) return false;
  if (value.startsWith("/")) return !value.includes("..");
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function parsePostPayload(
  body: unknown,
  existingId?: number
): { input: PostInput } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "请求数据格式不正确" };
  }
  const record = body as Record<string, unknown>;

  const title = asString(record.title, 120);
  if (title.length < 1) return { error: "请填写文章标题" };

  const content = asString(record.content, 100_000);
  if (content.length < 1) return { error: "请填写文章内容" };

  const status = record.status === "published" ? "published" : "draft";
  const excerpt = asString(record.excerpt, 300) || deriveExcerpt(content);

  const cover = asString(record.cover, 500);
  if (!isSafeCover(cover)) return { error: "封面地址格式不正确" };

  const categoryIdRaw = asInt(record.categoryId);
  const categoryId =
    categoryIdRaw && categoryIdRaw > 0 && categoryExists(categoryIdRaw)
      ? categoryIdRaw
      : null;

  const validTagIds = new Set(listTags(true).map((tag) => tag.id));
  const rawTagIds = Array.isArray(record.tagIds) ? record.tagIds : [];
  const tagIds = Array.from(
    new Set(
      rawTagIds
        .map((value) => asInt(value))
        .filter(
          (value): value is number =>
            value !== null && value > 0 && validTagIds.has(value)
        )
    )
  );

  const pinned = asBoolean(record.pinned);

  const slugInput = asString(record.slug, 120);
  let slug =
    slugify(slugInput || title) || `post-${Date.now().toString(36)}`;

  if (slugExists(slug, existingId)) {
    if (existingId) {
      return { error: "该 slug 已被其他文章使用，请修改后重试" };
    }
    const base = slug;
    let suffix = 2;
    while (slugExists(slug) && suffix < 200) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }
    if (slugExists(slug)) {
      slug = `post-${Date.now().toString(36)}`;
    }
  }

  return {
    input: {
      title,
      slug,
      excerpt,
      content,
      cover,
      categoryId,
      status,
      pinned,
      tagIds,
    },
  };
}
