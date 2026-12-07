import { getDb } from "./db";
import type {
  Category,
  CommentItem,
  CommentStatus,
  Paginated,
  PostDetail,
  PostStatus,
  PostSummary,
  Tag,
  TagRef,
} from "./types";
import { escapeLike } from "./utils";

const POST_FIELDS = `
  p.id, p.title, p.slug, p.excerpt, p.cover, p.category_id,
  p.status, p.pinned, p.views, p.created_at, p.updated_at,
  c.name AS category_name, c.slug AS category_slug,
  (SELECT COUNT(*) FROM comments cm WHERE cm.post_id = p.id AND cm.status = 'approved') AS comment_count
`;

interface PostRow {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  cover: string;
  content?: string;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  status: PostStatus;
  pinned: number;
  views: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
}

function toPostSummary(row: PostRow): PostSummary {
  return {
    id: Number(row.id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    cover: row.cover,
    category_id: row.category_id === null ? null : Number(row.category_id),
    category_name: row.category_name,
    category_slug: row.category_slug,
    status: row.status,
    pinned: Number(row.pinned),
    views: Number(row.views),
    comment_count: Number(row.comment_count),
    created_at: row.created_at,
    updated_at: row.updated_at,
    tags: [],
  };
}

function attachTags<T extends PostSummary>(posts: T[]): T[] {
  if (posts.length === 0) return posts;
  const db = getDb();
  const placeholders = posts.map(() => "?").join(", ");
  const rows = db
    .prepare(
      `SELECT pt.post_id, t.id, t.name, t.slug
       FROM post_tags pt
       JOIN tags t ON t.id = pt.tag_id
       WHERE pt.post_id IN (${placeholders})
       ORDER BY t.id ASC`
    )
    .all(...posts.map((post) => post.id)) as unknown as Array<{
    post_id: number;
    id: number;
    name: string;
    slug: string;
  }>;

  const map = new Map<number, TagRef[]>();
  for (const row of rows) {
    const list = map.get(Number(row.post_id)) ?? [];
    list.push({ id: Number(row.id), name: row.name, slug: row.slug });
    map.set(Number(row.post_id), list);
  }
  for (const post of posts) {
    post.tags = map.get(post.id) ?? [];
  }
  return posts;
}

export interface PostQueryOptions {
  page?: number;
  perPage?: number;
  categorySlug?: string;
  tagSlug?: string;
  q?: string;
  sort?: "latest" | "popular";
  includeDrafts?: boolean;
  status?: PostStatus;
  categoryId?: number;
  admin?: boolean;
}

export function listPosts(
  options: PostQueryOptions = {}
): Paginated<PostSummary> {
  const db = getDb();
  const perPage = Math.min(50, Math.max(1, options.perPage ?? 6));
  const requestedPage = Math.max(1, Math.floor(options.page ?? 1));

  const where: string[] = [];
  const params: Array<string | number> = [];

  if (!options.includeDrafts) {
    where.push("p.status = 'published'");
  } else if (options.status) {
    where.push("p.status = ?");
    params.push(options.status);
  }

  if (options.categorySlug) {
    where.push("c.slug = ?");
    params.push(options.categorySlug);
  }

  if (options.categoryId) {
    where.push("p.category_id = ?");
    params.push(options.categoryId);
  }

  if (options.tagSlug) {
    where.push(
      `EXISTS (
        SELECT 1 FROM post_tags pt
        JOIN tags t ON t.id = pt.tag_id
        WHERE pt.post_id = p.id AND t.slug = ?
      )`
    );
    params.push(options.tagSlug);
  }

  if (options.q) {
    const like = `%${escapeLike(options.q)}%`;
    where.push(
      `(p.title LIKE ? ESCAPE '\\' OR p.excerpt LIKE ? ESCAPE '\\' OR p.content LIKE ? ESCAPE '\\')`
    );
    params.push(like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const fromSql = `FROM posts p LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total ${fromSql}`)
    .get(...params) as { total: number };
  const total = Number(totalRow.total);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(requestedPage, totalPages);

  const order =
    options.sort === "popular"
      ? "p.views DESC, p.created_at DESC"
      : options.admin
        ? "p.pinned DESC, p.updated_at DESC"
        : "p.pinned DESC, p.created_at DESC";

  const rows = db
    .prepare(
      `SELECT ${POST_FIELDS}
       ${fromSql}
       ORDER BY ${order}
       LIMIT ? OFFSET ?`
    )
    .all(...params, perPage, (page - 1) * perPage) as unknown as PostRow[];

  return {
    items: attachTags(rows.map(toPostSummary)),
    total,
    page,
    perPage,
    totalPages,
  };
}

export function getPostBySlug(
  slug: string,
  includeDrafts = false
): PostDetail | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${POST_FIELDS}, p.content
       FROM posts p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? ${includeDrafts ? "" : "AND p.status = 'published'"}` 
    )
    .get(slug) as unknown as PostRow | undefined;
  if (!row) return null;
  const post: PostDetail = { ...toPostSummary(row), content: row.content ?? "" };
  attachTags([post]);
  return post;
}

export function getPostById(id: number): PostDetail | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${POST_FIELDS}, p.content
       FROM posts p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`
    )
    .get(id) as unknown as PostRow | undefined;
  if (!row) return null;
  const post: PostDetail = { ...toPostSummary(row), content: row.content ?? "" };
  attachTags([post]);
  return post;
}

export function getPostTagIds(postId: number): number[] {
  const rows = getDb()
    .prepare("SELECT tag_id FROM post_tags WHERE post_id = ?")
    .all(postId) as unknown as Array<{ tag_id: number }>;
  return rows.map((row) => Number(row.tag_id));
}

export function getAdjacentPosts(post: {
  id: number;
  created_at: string;
}): {
  prev: { title: string; slug: string } | null;
  next: { title: string; slug: string } | null;
} {
  const db = getDb();
  const prev = db
    .prepare(
      `SELECT title, slug FROM posts
       WHERE status = 'published' AND created_at < ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(post.created_at) as { title: string; slug: string } | undefined;

  const next = db
    .prepare(
      `SELECT title, slug FROM posts
       WHERE status = 'published' AND created_at > ?
       ORDER BY created_at ASC LIMIT 1`
    )
    .get(post.created_at) as { title: string; slug: string } | undefined;

  return { prev: prev ?? null, next: next ?? null };
}

export function getRelatedPosts(
  postId: number,
  categoryId: number | null,
  limit = 3
): PostSummary[] {
  const db = getDb();
  const rows = categoryId
    ? (db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published' AND p.id <> ? AND p.category_id = ?
           ORDER BY p.views DESC, p.created_at DESC LIMIT ?`
        )
        .all(postId, categoryId, limit) as unknown as PostRow[])
    : (db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published' AND p.id <> ?
           ORDER BY p.views DESC, p.created_at DESC LIMIT ?`
        )
        .all(postId, limit) as unknown as PostRow[]);

  return attachTags(rows.map(toPostSummary));
}

export function getHotPosts(limit = 5, excludeId?: number): PostSummary[] {
  const db = getDb();
  const rows = excludeId
    ? (db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published' AND p.id <> ?
           ORDER BY p.views DESC, p.created_at DESC LIMIT ?`
        )
        .all(excludeId, limit) as unknown as PostRow[])
    : (db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published'
           ORDER BY p.views DESC, p.created_at DESC LIMIT ?`
        )
        .all(limit) as unknown as PostRow[]);
  return attachTags(rows.map(toPostSummary));
}

export function listCategories(includeDrafts = false): Category[] {
  const db = getDb();
  const statusSql = includeDrafts ? "" : "AND p.status = 'published'";
  const rows = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM posts p WHERE p.category_id = c.id ${statusSql}) AS count
       FROM categories c
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all() as unknown as Array<Category & { count: number }>;
  return rows.map((row) => ({
    ...row,
    id: Number(row.id),
    sort_order: Number(row.sort_order),
    count: Number(row.count),
  }));
}

export function listTags(includeDrafts = false): Tag[] {
  const db = getDb();
  const statusSql = includeDrafts ? "" : "AND p.status = 'published'";
  const rows = db
    .prepare(
      `SELECT t.*,
        (SELECT COUNT(*) FROM post_tags pt JOIN posts p ON p.id = pt.post_id
         WHERE pt.tag_id = t.id ${statusSql}) AS count
       FROM tags t
       ORDER BY count DESC, t.id ASC`
    )
    .all() as unknown as Array<Tag & { count: number }>;
  return rows.map((row) => ({
    ...row,
    id: Number(row.id),
    count: Number(row.count),
  }));
}

export function getCategoryBySlug(slug: string): Category | null {
  const row = getDb()
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .get(slug) as unknown as Category | undefined;
  if (!row) return null;
  return { ...row, id: Number(row.id), sort_order: Number(row.sort_order) };
}

export function categoryExists(id: number): boolean {
  const row = getDb()
    .prepare("SELECT id FROM categories WHERE id = ?")
    .get(id) as { id: number } | undefined;
  return Boolean(row);
}

export function getCategoryById(id: number): Category | null {
  const row = getDb()
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as unknown as Category | undefined;
  if (!row) return null;
  return { ...row, id: Number(row.id), sort_order: Number(row.sort_order) };
}

export function getTagBySlug(slug: string): Tag | null {
  const row = getDb()
    .prepare("SELECT * FROM tags WHERE slug = ?")
    .get(slug) as unknown as Tag | undefined;
  if (!row) return null;
  return { ...row, id: Number(row.id) };
}

export function getTagById(id: number): Tag | null {
  const row = getDb()
    .prepare("SELECT * FROM tags WHERE id = ?")
    .get(id) as unknown as Tag | undefined;
  if (!row) return null;
  return { ...row, id: Number(row.id) };
}

export function getApprovedComments(postId: number): CommentItem[] {
  const rows = getDb()
    .prepare(
      `SELECT id, post_id, nickname, email, content, status, ip, created_at
       FROM comments
       WHERE post_id = ? AND status = 'approved'
       ORDER BY created_at ASC`
    )
    .all(postId) as unknown as CommentItem[];
  return rows.map((row) => ({
    ...row,
    id: Number(row.id),
    post_id: Number(row.post_id),
  }));
}

export function getLatestComments(limit = 5): CommentItem[] {
  const rows = getDb()
    .prepare(
      `SELECT cm.*, p.title AS post_title, p.slug AS post_slug
       FROM comments cm JOIN posts p ON p.id = cm.post_id
       ORDER BY cm.created_at DESC LIMIT ?`
    )
    .all(limit) as unknown as CommentItem[];
  return rows;
}

export interface AdminCommentQuery {
  status?: CommentStatus | "all";
  page?: number;
  perPage?: number;
}

export function listCommentsForAdmin(
  options: AdminCommentQuery = {}
): Paginated<CommentItem> {
  const db = getDb();
  const status = options.status ?? "all";
  const perPage = Math.min(50, Math.max(1, options.perPage ?? 10));
  const requestedPage = Math.max(1, Math.floor(options.page ?? 1));

  const where = status === "all" ? "" : "WHERE cm.status = ?";
  const params: string[] = status === "all" ? [] : [status];

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM comments cm ${where}`)
    .get(...params) as { total: number };
  const total = Number(totalRow.total);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(requestedPage, totalPages);

  const rows = db
    .prepare(
      `SELECT cm.*, p.title AS post_title, p.slug AS post_slug
       FROM comments cm LEFT JOIN posts p ON p.id = cm.post_id
       ${where}
       ORDER BY cm.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, perPage, (page - 1) * perPage) as unknown as CommentItem[];

  return {
    items: rows.map((row) => ({
      ...row,
      id: Number(row.id),
      post_id: Number(row.post_id),
    })),
    total,
    page,
    perPage,
    totalPages,
  };
}

export function getCommentStatusCounts(): Record<
  CommentStatus | "total",
  number
> {
  const rows = getDb()
    .prepare("SELECT status, COUNT(*) AS count FROM comments GROUP BY status")
    .all() as unknown as Array<{ status: CommentStatus; count: number }>;
  const counts: Record<CommentStatus | "total", number> = {
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
  };
  for (const row of rows) {
    counts[row.status] = Number(row.count);
    counts.total += Number(row.count);
  }
  return counts;
}

export interface DashboardStats {
  posts: { total: number; published: number; draft: number };
  comments: Record<CommentStatus | "total", number>;
  totalViews: number;
  categoryCount: number;
  tagCount: number;
  trend: Array<{ date: string; label: string; count: number }>;
  hotPosts: PostSummary[];
  recentComments: CommentItem[];
  recentPosts: PostSummary[];
}

export function getDashboardStats(): DashboardStats {
  const db = getDb();

  const postCounts = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft
       FROM posts`
    )
    .get() as { total: number; published: number | null; draft: number | null };

  const viewRow = db
    .prepare(
      "SELECT COALESCE(SUM(views), 0) AS total FROM posts WHERE status = 'published'"
    )
    .get() as { total: number };

  const categoryRow = db
    .prepare("SELECT COUNT(*) AS total FROM categories")
    .get() as { total: number };
  const tagRow = db
    .prepare("SELECT COUNT(*) AS total FROM tags")
    .get() as { total: number };

  const since = new Date(Date.now() - 13 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const trendRows = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS count
       FROM post_views WHERE created_at >= ?
       GROUP BY date ORDER BY date ASC`
    )
    .all(since) as unknown as Array<{ date: string; count: number }>;
  const trendMap = new Map(trendRows.map((row) => [row.date, Number(row.count)]));

  const trend: DashboardStats["trend"] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    trend.push({
      date: key,
      label: key.slice(5),
      count: trendMap.get(key) ?? 0,
    });
  }

  const hotPosts = attachTags(
    (
      db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published'
           ORDER BY p.views DESC LIMIT 5`
        )
        .all() as unknown as PostRow[]
    ).map(toPostSummary)
  );

  const recentComments = db
    .prepare(
      `SELECT cm.*, p.title AS post_title, p.slug AS post_slug
       FROM comments cm LEFT JOIN posts p ON p.id = cm.post_id
       ORDER BY cm.created_at DESC LIMIT 5`
    )
    .all() as unknown as CommentItem[];

  const recentPosts = attachTags(
    (
      db
        .prepare(
          `SELECT ${POST_FIELDS}
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           ORDER BY p.updated_at DESC LIMIT 5`
        )
        .all() as unknown as PostRow[]
    ).map(toPostSummary)
  );

  return {
    posts: {
      total: Number(postCounts.total),
      published: Number(postCounts.published ?? 0),
      draft: Number(postCounts.draft ?? 0),
    },
    comments: getCommentStatusCounts(),
    totalViews: Number(viewRow.total),
    categoryCount: Number(categoryRow.total),
    tagCount: Number(tagRow.total),
    trend,
    hotPosts,
    recentComments: recentComments.map((row) => ({
      ...row,
      id: Number(row.id),
      post_id: Number(row.post_id),
    })),
    recentPosts,
  };
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: string;
  categoryId: number | null;
  status: PostStatus;
  pinned: boolean;
  tagIds: number[];
}

export function slugExists(slug: string, excludeId?: number): boolean {
  const row = excludeId
    ? (getDb()
        .prepare("SELECT id FROM posts WHERE slug = ? AND id <> ?")
        .get(slug, excludeId) as { id: number } | undefined)
    : (getDb()
        .prepare("SELECT id FROM posts WHERE slug = ?")
        .get(slug) as { id: number } | undefined);
  return Boolean(row);
}

function replacePostTags(postId: number, tagIds: number[]): void {
  const db = getDb();
  db.prepare("DELETE FROM post_tags WHERE post_id = ?").run(postId);
  const stmt = db.prepare(
    "INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)"
  );
  for (const tagId of tagIds) {
    stmt.run(postId, tagId);
  }
}

export function createPost(input: PostInput): number {
  const db = getDb();
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare(
        `INSERT INTO posts
          (title, slug, excerpt, content, cover, category_id, status, pinned, views, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .run(
        input.title,
        input.slug,
        input.excerpt,
        input.content,
        input.cover,
        input.categoryId,
        input.status,
        input.pinned ? 1 : 0,
        now,
        now
      );
    const postId = Number(result.lastInsertRowid);
    replacePostTags(postId, input.tagIds);
    db.exec("COMMIT");
    return postId;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function updatePost(id: number, input: PostInput): boolean {
  const db = getDb();
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare(
        `UPDATE posts SET
          title = ?, slug = ?, excerpt = ?, content = ?, cover = ?,
          category_id = ?, status = ?, pinned = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        input.title,
        input.slug,
        input.excerpt,
        input.content,
        input.cover,
        input.categoryId,
        input.status,
        input.pinned ? 1 : 0,
        now,
        id
      );
    replacePostTags(id, input.tagIds);
    db.exec("COMMIT");
    return Number(result.changes) > 0;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function deletePost(id: number): boolean {
  const result = getDb().prepare("DELETE FROM posts WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function setPostStatus(id: number, status: PostStatus): boolean {
  const result = getDb()
    .prepare("UPDATE posts SET status = ?, updated_at = ? WHERE id = ?")
    .run(status, new Date().toISOString(), id);
  return Number(result.changes) > 0;
}

export function setPostPinned(id: number, pinned: boolean): boolean {
  const result = getDb()
    .prepare("UPDATE posts SET pinned = ?, updated_at = ? WHERE id = ?")
    .run(pinned ? 1 : 0, new Date().toISOString(), id);
  return Number(result.changes) > 0;
}

export function recordView(postId: number): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const result = db
      .prepare("UPDATE posts SET views = views + 1 WHERE id = ? AND status = 'published'")
      .run(postId);
    if (Number(result.changes) > 0) {
      db.prepare(
        "INSERT INTO post_views (post_id, created_at) VALUES (?, ?)"
      ).run(postId, new Date().toISOString());
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function countPostsInCategory(categoryId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS total FROM posts WHERE category_id = ?")
    .get(categoryId) as { total: number };
  return Number(row.total);
}

export function countPostsWithTag(tagId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS total FROM post_tags WHERE tag_id = ?")
    .get(tagId) as { total: number };
  return Number(row.total);
}

export function createCategory(input: {
  name: string;
  slug: string;
  description: string;
  color: string;
  sortOrder: number;
}): number {
  const result = getDb()
    .prepare(
      `INSERT INTO categories (name, slug, description, color, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.name,
      input.slug,
      input.description,
      input.color,
      input.sortOrder,
      new Date().toISOString()
    );
  return Number(result.lastInsertRowid);
}

export function updateCategory(
  id: number,
  input: {
    name: string;
    slug: string;
    description: string;
    color: string;
    sortOrder: number;
  }
): boolean {
  const result = getDb()
    .prepare(
      `UPDATE categories SET name = ?, slug = ?, description = ?, color = ?, sort_order = ?
       WHERE id = ?`
    )
    .run(
      input.name,
      input.slug,
      input.description,
      input.color,
      input.sortOrder,
      id
    );
  return Number(result.changes) > 0;
}

export function deleteCategory(id: number): void {
  getDb().prepare("DELETE FROM categories WHERE id = ?").run(id);
}

export function categorySlugExists(slug: string, excludeId?: number): boolean {
  const row = excludeId
    ? (getDb()
        .prepare("SELECT id FROM categories WHERE slug = ? AND id <> ?")
        .get(slug, excludeId) as { id: number } | undefined)
    : (getDb()
        .prepare("SELECT id FROM categories WHERE slug = ?")
        .get(slug) as { id: number } | undefined);
  return Boolean(row);
}

export function createTag(input: { name: string; slug: string }): number {
  const result = getDb()
    .prepare("INSERT INTO tags (name, slug, created_at) VALUES (?, ?, ?)")
    .run(input.name, input.slug, new Date().toISOString());
  return Number(result.lastInsertRowid);
}

export function updateTag(
  id: number,
  input: { name: string; slug: string }
): boolean {
  const result = getDb()
    .prepare("UPDATE tags SET name = ?, slug = ? WHERE id = ?")
    .run(input.name, input.slug, id);
  return Number(result.changes) > 0;
}

export function deleteTag(id: number): void {
  getDb().prepare("DELETE FROM tags WHERE id = ?").run(id);
}

export function tagSlugExists(slug: string, excludeId?: number): boolean {
  const row = excludeId
    ? (getDb()
        .prepare("SELECT id FROM tags WHERE slug = ? AND id <> ?")
        .get(slug, excludeId) as { id: number } | undefined)
    : (getDb()
        .prepare("SELECT id FROM tags WHERE slug = ?")
        .get(slug) as { id: number } | undefined);
  return Boolean(row);
}

export function tagNameExists(name: string, excludeId?: number): boolean {
  const row = excludeId
    ? (getDb()
        .prepare("SELECT id FROM tags WHERE name = ? AND id <> ?")
        .get(name, excludeId) as { id: number } | undefined)
    : (getDb()
        .prepare("SELECT id FROM tags WHERE name = ?")
        .get(name) as { id: number } | undefined);
  return Boolean(row);
}

export function categoryNameExists(
  name: string,
  excludeId?: number
): boolean {
  const row = excludeId
    ? (getDb()
        .prepare("SELECT id FROM categories WHERE name = ? AND id <> ?")
        .get(name, excludeId) as { id: number } | undefined)
    : (getDb()
        .prepare("SELECT id FROM categories WHERE name = ?")
        .get(name) as { id: number } | undefined);
  return Boolean(row);
}

export function insertComment(input: {
  postId: number;
  nickname: string;
  email: string;
  content: string;
  ip: string;
  userAgent: string;
}): number {
  const result = getDb()
    .prepare(
      `INSERT INTO comments (post_id, nickname, email, content, status, ip, user_agent, created_at)
       VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)`
    )
    .run(
      input.postId,
      input.nickname,
      input.email,
      input.content,
      input.ip,
      input.userAgent,
      new Date().toISOString()
    );
  return Number(result.lastInsertRowid);
}

export function postExists(postId: number): boolean {
  const row = getDb()
    .prepare("SELECT id FROM posts WHERE id = ? AND status = 'published'")
    .get(postId) as { id: number } | undefined;
  return Boolean(row);
}

export function setCommentStatus(
  id: number,
  status: CommentStatus
): boolean {
  const result = getDb()
    .prepare("UPDATE comments SET status = ? WHERE id = ?")
    .run(status, id);
  return Number(result.changes) > 0;
}

export function deleteComment(id: number): boolean {
  const result = getDb().prepare("DELETE FROM comments WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function getAllPublishedPosts(): Array<{
  slug: string;
  updated_at: string;
}> {
  return getDb()
    .prepare(
      "SELECT slug, updated_at FROM posts WHERE status = 'published' ORDER BY updated_at DESC"
    )
    .all() as unknown as Array<{ slug: string; updated_at: string }>;
}
