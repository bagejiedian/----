import type { SiteSettings } from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "八哥博客",
  site_tagline: "分享技术 · 记录成长",
  site_description:
    "一个专注于前端开发、后端技术与效率工具的个人博客，记录真实项目中的思考与实践。",
  site_keywords: "个人博客,前端开发,后端技术,Next.js,Node.js,技术分享",
  author_name: "八哥",
  author_bio:
    "一名热爱折腾的全栈开发者，喜欢把复杂问题讲简单。这里记录我的技术笔记与生活碎片。",
  author_avatar: "/avatar.svg",
  author_email: "hello@example.com",
  author_github: "https://github.com/",
  footer_text: "用文字记录思考，用代码改变世界。",
  icp: "备案号：请替换为你的 ICP 备案号",
  posts_per_page: "6",
  comments_enabled: "1",
  about_content: `## 关于我

你好，我是**八哥**，一名全栈开发者，目前主要关注 Web 前端工程化、Node.js 服务端开发与自动化工具。

这个博客创建于 2024 年，最初只是用来整理零散的笔记，后来慢慢变成了一个公开的写作空间。我相信**写作是最好的思考方式**：把一个问题讲清楚，往往意味着真正理解了它。

### 我在写什么

- 前端框架与工程实践：React、Next.js、TypeScript
- 后端与数据库：Node.js、SQLite、接口设计
- 部署与效率：Docker、Nginx、各类提效工具

### 联系我

如果你对文章内容有疑问，或者想聊聊技术，欢迎在文章下方留言，也可以通过邮件与我联系。`,
};

export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[];

export const ADMIN_DEFAULT_USERNAME = "admin";
export const ADMIN_DEFAULT_PASSWORD = "Admin@123456";
