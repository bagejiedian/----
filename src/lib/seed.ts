import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";
import {
  ADMIN_DEFAULT_PASSWORD,
  ADMIN_DEFAULT_USERNAME,
  DEFAULT_SETTINGS,
} from "./defaults";

function isoDaysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - days * 86_400_000 - hours * 3_600_000).toISOString();
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface SeedPost {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: string;
  category: string;
  tags: string[];
  status: "published" | "draft";
  pinned?: boolean;
  views: number;
  daysAgo: number;
}

const CATEGORIES = [
  {
    name: "前端开发",
    slug: "frontend",
    description: "React、Next.js、CSS 与浏览器相关的工程实践。",
    color: "#3b82f6",
    sort: 1,
  },
  {
    name: "后端技术",
    slug: "backend",
    description: "Node.js、数据库设计与接口开发笔记。",
    color: "#10b981",
    sort: 2,
  },
  {
    name: "运维部署",
    slug: "devops",
    description: "Docker、Nginx、CI/CD 与服务器运维经验。",
    color: "#f59e0b",
    sort: 3,
  },
  {
    name: "工具效率",
    slug: "tools",
    description: "效率工具、开发环境与工作流优化。",
    color: "#8b5cf6",
    sort: 4,
  },
  {
    name: "生活随笔",
    slug: "life",
    description: "关于学习、成长与生活的一些记录。",
    color: "#f43f5e",
    sort: 5,
  },
];

const TAGS = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "SQLite",
  "Docker",
  "Nginx",
  "性能优化",
  "教程",
  "SEO",
  "CSS",
  "部署",
];

const POSTS: SeedPost[] = [
  {
    title: "Next.js 16 实战：从零搭建高性能个人博客",
    slug: "build-blog-with-nextjs-16",
    excerpt:
      "从项目初始化、App Router 路由设计到 SQLite 数据层，完整记录一个可上线博客的搭建过程。",
    cover: "/covers/1.svg",
    category: "前端开发",
    tags: ["Next.js", "React", "TypeScript"],
    status: "published",
    pinned: true,
    views: 3280,
    daysAgo: 2,
    content: `## 为什么又写一个博客？

市面上的博客系统很多，但真正用起来顺手的不多：要么主题改不动，要么后台太重。于是我决定用 Next.js 自己写一个，顺便把 App Router 的最佳实践完整跑一遍。

> 目标很明确：前台好看、后台够用、部署简单、数据可控。

## 技术选型

- **框架**：Next.js 16（App Router + React Server Components）
- **样式**：Tailwind CSS v4
- **数据库**：SQLite（Node.js 内置模块）
- **部署**：Docker + Nginx

选择 SQLite 的原因很简单：个人博客的数据量很小，单文件数据库的备份和迁移都极其方便。

## 项目结构

~~~text
src/
├── app/
│   ├── (site)/          # 前台页面
│   ├── admin/           # 管理后台
│   └── api/             # 接口
├── components/
└── lib/
~~~

把前台和后台拆成两个路由组，可以让布局完全独立，互不影响。

## 数据层设计

文章、分类、标签、评论是核心的四张表，另外用一张关联表维护文章与标签的多对多关系：

~~~sql
CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
);
~~~

查询时通过 JOIN 一次性取出文章和分类信息，再批量查询标签，避免 N+1 问题。

## 几个实现细节

1. 数据库读取页面使用动态渲染，保证内容实时；
2. 后台保存文章后调用 \`revalidatePath\` 刷新缓存；
3. 评论默认进入待审核状态，避免垃圾评论直接展示；
4. 所有写接口都做同源校验与参数校验。

## 小结

自己写博客最大的好处不是省了多少钱，而是每一个像素、每一条数据都在自己手里。如果你也想折腾，不妨从这套代码结构开始。`,
  },
  {
    title: "React Server Components 到底解决了什么问题？",
    slug: "react-server-components-explained",
    excerpt:
      "从渲染模型、Bundle 体积到数据获取方式，聊聊 RSC 给前端开发带来的真实变化。",
    cover: "/covers/2.svg",
    category: "前端开发",
    tags: ["React", "性能优化"],
    status: "published",
    views: 2140,
    daysAgo: 5,
    content: `## 从一次首屏优化说起

几个月前，我把一个后台项目从纯客户端渲染迁移到 RSC。首屏 JS 体积从 780KB 降到了 210KB，最直观的变化是：用户点开页面，内容来得更快了。

这不是魔法，而是渲染位置发生了变化。

## 传统 CSR 的问题

在纯客户端渲染模式下，浏览器需要经历：

1. 下载 HTML 骨架；
2. 下载并执行 JS；
3. 发起数据请求；
4. 渲染内容。

用户等待的时间被串行放大，网络差的场景尤其明显。

## RSC 的核心思路

服务端组件在服务器上完成渲染，只把**序列化后的 UI 描述**发送给浏览器，不需要把组件代码本身打包进去。

~~~tsx
async function PostList() {
  const posts = await db.post.findMany();
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  );
}
~~~

注意这段代码里没有 \`useEffect\`，也没有加载状态。数据在服务端直接准备好，组件天然是异步的。

## 什么时候仍然需要客户端组件

- 需要处理点击、输入等交互；
- 依赖浏览器 API；
- 需要维护本地状态。

实践中的原则是：**尽可能把组件留在服务端，只在叶子节点使用客户端组件**。

## 一些容易踩的坑

- Server Component 不能使用 \`useState\`；
- 传给客户端组件的 props 必须可序列化；
- 第三方库如果没有标记 \`"use client"\`，可能无法直接在服务端使用。

## 总结

RSC 不是银弹，但它确实让“数据获取”回到了更自然的位置。理解边界之后，你会写出更小、更快、也更容易维护的页面。`,
  },
  {
    title: "Node.js 原生 SQLite 上手：告别原生依赖",
    slug: "nodejs-native-sqlite-guide",
    excerpt:
      "Node.js 内置的 node:sqlite 模块已经可以使用，本文用一个博客项目演示完整的增删改查。",
    cover: "/covers/3.svg",
    category: "后端技术",
    tags: ["Node.js", "SQLite"],
    status: "published",
    views: 1760,
    daysAgo: 8,
    content: `## 为什么关注 node:sqlite

过去在 Node.js 里使用 SQLite，几乎都要依赖 better-sqlite3 这类原生模块。它们性能很好，但每次升级 Node 大版本，都可能遇到编译失败的问题。

从 Node.js 22.5 开始，官方提供了内置的 \`node:sqlite\` 模块，零依赖即可操作 SQLite 数据库。

## 建立连接

~~~js
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("./data/blog.db");
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
~~~

建议开启 WAL 模式，读写并发表现会好很多。

## 建表与写入

~~~js
db.exec(\`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  )
\`);

const stmt = db.prepare(
  "INSERT INTO posts (title, slug, created_at) VALUES (?, ?, ?)"
);
stmt.run("第一篇博客", "hello-world", new Date().toISOString());
~~~

所有值都通过占位符传入，避免手写 SQL 拼接带来的注入风险。

## 查询

~~~js
const posts = db.prepare("SELECT * FROM posts ORDER BY id DESC").all();
const post = db.prepare("SELECT * FROM posts WHERE slug = ?").get("hello-world");
~~~

返回结果是普通对象数组，可以直接交给页面渲染。

## 事务

批量写入时务必使用事务，否则每条语句都会触发一次磁盘同步：

~~~js
db.exec("BEGIN");
try {
  // 批量写入
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}
~~~

## 注意事项

1. 生产环境建议使用 Node.js 22.5 以上版本；
2. 数据库文件需要放在持久化目录；
3. 定期备份，SQLite 的备份就是复制文件本身。

## 小结

对于中小型项目，node:sqlite 已经足够好用。少一个原生依赖，部署就少一类玄学问题。`,
  },
  {
    title: "用 Docker + Nginx 部署 Next.js 应用的完整流程",
    slug: "deploy-nextjs-with-docker-nginx",
    excerpt:
      "从编写 Dockerfile、配置反向代理到 HTTPS，一步步把 Next.js 应用部署到自己的服务器。",
    cover: "/covers/4.svg",
    category: "运维部署",
    tags: ["Docker", "Nginx", "部署"],
    status: "published",
    views: 1520,
    daysAgo: 12,
    content: `## 部署前准备

一台安装了 Docker 的 Linux 服务器、一个解析好的域名，以及能正常构建的项目。本文假设应用监听 3000 端口。

## 编写 Dockerfile

~~~dockerfile
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app ./
EXPOSE 3000
CMD ["npm", "start"]
~~~

多阶段构建可以显著减小镜像体积。

## 使用 compose 管理

~~~yaml
services:
  blog:
    build: .
    restart: always
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - ./data:/app/data
      - ./public/uploads:/app/public/uploads
~~~

数据库和上传目录一定要挂载到宿主机，否则重建容器时数据会丢失。

## Nginx 反向代理

~~~nginx
server {
  listen 80;
  server_name blog.example.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
~~~

## 配置 HTTPS

使用 certbot 申请免费证书：

~~~bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d blog.example.com
~~~

证书会自动续期，基本不需要额外维护。

## 常见问题

- **502 Bad Gateway**：先确认应用是否真的起来了；
- **静态资源 404**：检查 Nginx 是否拦截了 \`/_next/\` 路径；
- **数据丢失**：回头检查数据卷挂载是否正确。

## 小结

部署本身并不复杂，难的是把每一步都做扎实。把数据持久化和反向代理配置好，一套小站就可以稳定运行很久。`,
  },
  {
    title: "TypeScript 泛型进阶：写出更安全的工具函数",
    slug: "typescript-generics-in-depth",
    excerpt:
      "通过几个真实例子，理解泛型约束、条件类型与映射类型，让类型系统真正为你所用。",
    cover: "/covers/5.svg",
    category: "前端开发",
    tags: ["TypeScript"],
    status: "published",
    views: 1380,
    daysAgo: 16,
    content: `## 泛型不是语法糖

很多人写泛型只是为了让函数“看起来通用”，但实际上，泛型的价值在于**把类型关系表达出来**。

## 从一个 pick 函数说起

~~~ts
function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    result[key] = obj[key];
  }
  return result;
}
~~~

这里的 \`K extends keyof T\` 把“合法键”的约束交给了编译器，传错字段会直接报错。

## 条件类型

~~~ts
type ApiResult<T> = T extends null
  ? { ok: false; error: string }
  : { ok: true; data: T };
~~~

配合 \`infer\` 可以从函数类型中提取返回值：

~~~ts
type Return<T> = T extends (...args: never[]) => infer R ? R : never;
~~~

## 映射类型

~~~ts
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object
    ? DeepReadonly<T[K]>
    : T[K];
};
~~~

递归映射可以一次性处理嵌套对象，非常适合配置类型。

## 实战建议

1. **优先推导，少写显式泛型参数**；
2. 用 \`unknown\` 代替 \`any\`，强制在使用前收窄类型；
3. 泛型约束要尽量收紧，而不是放宽；
4. 为复杂类型写单元测试，用类型断言验证。

## 小结

类型系统的本质是文档，而且是能被编译器验证的文档。写得越精确，重构时越安心。`,
  },
  {
    title: "写给前端工程师的 SEO 检查清单",
    slug: "frontend-seo-checklist",
    excerpt:
      "从 Meta 标签、结构化数据到渲染方式，整理一份可以直接照着做的 SEO 清单。",
    cover: "/covers/6.svg",
    category: "工具效率",
    tags: ["SEO", "教程"],
    status: "published",
    views: 980,
    daysAgo: 20,
    content: `## 为什么前端也要懂 SEO

页面是前端写出来的，标签、链接、加载方式都会影响搜索引擎如何理解你的站点。与其等 SEO 同学提单，不如在开发阶段就把该做的做好。

## 基础 Meta 信息

- 每页唯一的 \`title\` 与 \`description\`；
- 规范的 \`canonical\` 链接；
- Open Graph 与 Twitter Card，保证分享效果。

在 Next.js 中可以直接通过 \`generateMetadata\` 统一管理。

## 语义化结构

~~~html
<main>
  <article>
    <h1>文章标题</h1>
    <time datetime="2026-12-01">2026-12-01</time>
    <p>正文内容</p>
  </article>
</main>
~~~

标题层级不要跳跃，图片补全 \`alt\`，链接文字要有意义。

## 渲染方式

搜索引擎已经可以执行 JavaScript，但服务端渲染的内容仍然更快、更稳定。对于内容型站点，SSR 或 SSG 明显优于纯客户端渲染。

## 性能即体验

- 首屏 LCP 控制在 2.5 秒以内；
- 避免布局抖动；
- 图片使用合适的尺寸与格式；
- 减少阻塞渲染的第三方脚本。

## 站点地图与 robots

生成动态 \`sitemap.xml\`，并在 robots.txt 中放行需要收录的路径。后台、接口路径记得屏蔽。

## 检查清单

| 项目 | 是否完成 |
| --- | --- |
| 每页独立 title/description | ✅ |
| 语义化标签 | ✅ |
| 结构化数据 | ✅ |
| 移动端适配 | ✅ |
| 站点地图 | ✅ |

## 小结

SEO 没有玄学，更多是细节的累积。把上面这些基础项做到位，已经能超过大部分同类站点。`,
  },
  {
    title: "CSS 布局进阶：Grid 与 Flex 该如何取舍",
    slug: "css-grid-vs-flex",
    excerpt:
      "用几个典型场景说明两者的适用边界，别再为了用 Grid 而用 Grid。",
    cover: "/covers/7.svg",
    category: "前端开发",
    tags: ["CSS", "教程"],
    status: "published",
    views: 860,
    daysAgo: 24,
    content: `## 一句话结论

**一维布局用 Flex，二维布局用 Grid。** 但真正的项目里，情况往往没有这么简单。

## Flex 更擅长的场景

- 导航栏的左右分布；
- 卡片内部的垂直排列；
- 内容自适应、剩余空间分配。

~~~css
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
~~~

Flex 的核心是“沿一个方向分配空间”，简单直接。

## Grid 更擅长的场景

- 后台仪表盘的多区域布局；
- 需要严格对齐的卡片网格；
- 跨行跨列的复杂结构。

~~~css
.dashboard {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 64px 1fr;
  gap: 16px;
}
~~~

## 混合使用

不要把它们当成互斥的选择。外层用 Grid 划分区域，内部用 Flex 排列元素，是最常见的组合。

~~~css
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}
~~~

## 响应式的小技巧

~~~css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}
~~~

一行代码就能实现自适应列数，比写多个媒体查询轻松得多。

## 小结

工具没有优劣，场景才有。先想清楚布局是几维的，再决定用谁。`,
  },
  {
    title: "自建博客的技术选型复盘：我为什么放弃 WordPress",
    slug: "blog-tech-stack-review",
    excerpt:
      "对比 WordPress、Hexo 与自研方案，分享这次迁移的真实收益与踩过的坑。",
    cover: "/covers/8.svg",
    category: "工具效率",
    tags: ["教程", "性能优化"],
    status: "published",
    views: 640,
    daysAgo: 28,
    content: `## 背景

我的博客最早跑在 WordPress 上，插件装了一堆，页面越来越慢，后台也越来越臃肿。这次趁着有空，完整重做了一遍。

## 三种方案对比

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| WordPress | 生态成熟 | 重、需要维护 PHP 环境 |
| Hexo | 纯静态、快 | 动态功能弱 |
| 自研 | 完全可控 | 需要自己写代码 |

## 为什么选择自研

1. 我需要一个轻量的评论审核后台；
2. 希望文章和配置都能在同一个系统里管理；
3. 想借机实践 App Router 与 SQLite。

## 收益

- 首屏加载时间从 2.8s 降到 0.9s；
- 服务器内存占用从 300MB 降到 80MB；
- 数据只有两个目录，备份变成一条命令。

## 踩过的坑

- 中文 slug 在 URL 中的编码问题；
- SQLite 并发写入需要使用 WAL；
- 后台接口忘记做参数长度校验。

## 给想自研的朋友的建议

先用最小可用版本跑起来，再逐步加功能。不要一开始就设计一个“万能内容管理系统”，那大概率会烂尾。

## 小结

技术选型没有标准答案，适合自己的就是最好的。`,
  },
  {
    title: "2026 年度总结：保持输入，持续输出",
    slug: "2026-annual-summary",
    excerpt: "写在新年前夕的一些碎碎念，关于写作、学习与长期主义。",
    cover: "/covers/9.svg",
    category: "生活随笔",
    tags: ["教程"],
    status: "draft",
    views: 0,
    daysAgo: 1,
    content: `## 前言

这是一篇还在草稿箱里的年度总结，先记录几个关键词。

## 今年做了什么

- 完成了一次博客重构；
- 系统学习了数据库与部署相关知识；
- 坚持每月至少写两篇文章。

## 明年的计划

继续写作，继续输出，把更多真实项目经验整理成可复用的内容。

## 最后

感谢每一个阅读、留言的朋友。`,
  },
];

const COMMENTS: Array<{
  postSlug: string;
  nickname: string;
  email: string;
  content: string;
  status: "pending" | "approved" | "rejected";
  daysAgo: number;
  hours?: number;
}> = [
  {
    postSlug: "build-blog-with-nextjs-16",
    nickname: "小林",
    email: "lin@example.com",
    content:
      "写得很清楚，尤其是数据层那段。请问分类和标签的关联表是用外键级联删除的吗？",
    status: "approved",
    daysAgo: 1,
    hours: 4,
  },
  {
    postSlug: "build-blog-with-nextjs-16",
    nickname: "阿杰",
    email: "jie@example.com",
    content: "跟着做了一遍，启动时报 node:sqlite 找不到，是不是 Node 版本太低了？",
    status: "pending",
    daysAgo: 0,
    hours: 3,
  },
  {
    postSlug: "nodejs-native-sqlite-guide",
    nickname: "代码搬运工",
    email: "coder@example.com",
    content:
      "node:sqlite 确实省事，之前 better-sqlite3 每次升级 Node 都要重新编译，太痛苦了。",
    status: "approved",
    daysAgo: 2,
    hours: 6,
  },
  {
    postSlug: "deploy-nextjs-with-docker-nginx",
    nickname: "运维小张",
    email: "zhang@example.com",
    content:
      "补充一点：Nginx 记得把 client_max_body_size 调大，否则上传封面会直接 413。",
    status: "approved",
    daysAgo: 5,
  },
  {
    postSlug: "react-server-components-explained",
    nickname: "前端小白",
    email: "newbie@example.com",
    content: "RSC 和 SSR 的区别还是有点绕，能再出一篇对比吗？",
    status: "pending",
    daysAgo: 0,
    hours: 6,
  },
  {
    postSlug: "blog-tech-stack-review",
    nickname: "独立开发者",
    email: "indie@example.com",
    content: "同感，WordPress 插件装多了真的会失控。自研虽然累，但心里踏实。",
    status: "approved",
    daysAgo: 10,
  },
  {
    postSlug: "css-grid-vs-flex",
    nickname: "设计喵",
    email: "design@example.com",
    content: "auto-fill + minmax 那段很实用，已经用在新项目里了。",
    status: "approved",
    daysAgo: 15,
  },
];

export function seedDatabase(db: DatabaseSync): void {
  const now = new Date().toISOString();

  const adminRow = db.prepare("SELECT COUNT(*) AS count FROM admins").get() as {
    count: number;
  };
  if (Number(adminRow.count) === 0) {
    const username =
      process.env.ADMIN_USERNAME?.trim() || ADMIN_DEFAULT_USERNAME;
    const password = process.env.ADMIN_PASSWORD || ADMIN_DEFAULT_PASSWORD;
    db.prepare(
      "INSERT INTO admins (username, password_hash, display_name, created_at) VALUES (?, ?, ?, ?)"
    ).run(username, hashPassword(password), "站长", now);
  }

  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)"
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, value);
  }

  const postRow = db.prepare("SELECT COUNT(*) AS count FROM posts").get() as {
    count: number;
  };
  if (Number(postRow.count) > 0) return;

  const categoryIds = new Map<string, number>();
  const insertCategory = db.prepare(
    "INSERT INTO categories (name, slug, description, color, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  for (const category of CATEGORIES) {
    const result = insertCategory.run(
      category.name,
      category.slug,
      category.description,
      category.color,
      category.sort,
      now
    );
    categoryIds.set(category.name, Number(result.lastInsertRowid));
  }

  const tagIds = new Map<string, number>();
  const insertTag = db.prepare(
    "INSERT INTO tags (name, slug, created_at) VALUES (?, ?, ?)"
  );
  for (const tag of TAGS) {
    const result = insertTag.run(tag, slugifyTag(tag), now);
    tagIds.set(tag, Number(result.lastInsertRowid));
  }

  const postIds = new Map<string, number>();
  const insertPost = db.prepare(
    `INSERT INTO posts
      (title, slug, excerpt, content, cover, category_id, status, pinned, views, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertPostTag = db.prepare(
    "INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)"
  );

  db.exec("BEGIN");
  try {
    for (const post of POSTS) {
      const createdAt = isoDaysAgo(post.daysAgo, 2);
      const result = insertPost.run(
        post.title,
        post.slug,
        post.excerpt,
        post.content,
        post.cover,
        categoryIds.get(post.category) ?? null,
        post.status,
        post.pinned ? 1 : 0,
        post.views,
        createdAt,
        createdAt
      );
      const postId = Number(result.lastInsertRowid);
      postIds.set(post.slug, postId);
      for (const tag of post.tags) {
        const tagId = tagIds.get(tag);
        if (tagId) insertPostTag.run(postId, tagId);
      }
    }

    const insertComment = db.prepare(
      `INSERT INTO comments (post_id, nickname, email, content, status, ip, user_agent, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const comment of COMMENTS) {
      const postId = postIds.get(comment.postSlug);
      if (!postId) continue;
      insertComment.run(
        postId,
        comment.nickname,
        comment.email,
        comment.content,
        comment.status,
        "127.0.0.1",
        "Mozilla/5.0 (Seed Data)",
        isoDaysAgo(comment.daysAgo, comment.hours ?? 0)
      );
    }

    const insertView = db.prepare(
      "INSERT INTO post_views (post_id, created_at) VALUES (?, ?)"
    );
    for (const post of POSTS) {
      if (post.status !== "published") continue;
      const postId = postIds.get(post.slug);
      if (!postId) continue;
      const dailyBase = Math.max(3, Math.round(post.views / 240));
      for (let day = 0; day < 14; day += 1) {
        const factor = 0.55 + pseudoRandom(postId * 100 + day) * 1.1;
        const count = Math.max(1, Math.round(dailyBase * factor));
        const timestamp = isoDaysAgo(day, 0);
        for (let i = 0; i < count; i += 1) {
          insertView.run(postId, timestamp);
        }
      }
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function slugifyTag(name: string): string {
  const base = name
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return base || `tag-${Date.now().toString(36)}`;
}
