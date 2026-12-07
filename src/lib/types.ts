export type PostStatus = "published" | "draft";
export type CommentStatus = "pending" | "approved" | "rejected";

export interface AdminUser {
  id: number;
  username: string;
  display_name: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  sort_order: number;
  count?: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  count?: number;
}

export interface TagRef {
  id: number;
  name: string;
  slug: string;
}

export interface PostSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  cover: string;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  status: PostStatus;
  pinned: number;
  views: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  tags: TagRef[];
}

export interface PostDetail extends PostSummary {
  content: string;
}

export interface CommentItem {
  id: number;
  post_id: number;
  nickname: string;
  email: string;
  content: string;
  status: CommentStatus;
  ip: string;
  created_at: string;
  post_title?: string;
  post_slug?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  site_description: string;
  site_keywords: string;
  author_name: string;
  author_bio: string;
  author_avatar: string;
  author_email: string;
  author_github: string;
  footer_text: string;
  icp: string;
  posts_per_page: string;
  comments_enabled: string;
  about_content: string;
}
