# 八哥博客 · 个人博客系统

一个可直接运行、前后台一体的个人博客系统。前端参考 [bagekeji.com/blog](https://www.bagekeji.com/blog) 的设计语言，复刻了吸顶导航、快捷导航卡、渐变分类入口、文章列表 + 右侧栏布局、文章详情与目录等核心体验；同时提供独立的文章管理、分类标签、评论审核、站点配置与数据统计后台。

- 技术栈：Next.js 16（App Router / RSC）· React 19 · TypeScript · Tailwind CSS v4 · SQLite（Node.js 内置 `node:sqlite`）
- 零外部数据库依赖：单文件 SQLite + 本地文件上传，备份即复制两个目录
- 开箱即用：首次启动自动建表并写入演示文章、分类、标签与评论

---

## 一、功能清单

### 前台

- 首页文章列表：置顶、分类、日期、浏览量、评论数、最新 / 热门切换
- 响应式布局：桌面双栏（内容 + 侧边栏），移动端单栏折叠导航
- 文章详情：Markdown 渲染、代码高亮、自动目录（滚动高亮）、标签、上下篇
- 分类 / 标签：分类聚合页、标签云、按分类与标签筛选文章
- 搜索：标题、摘要、正文关键词检索，支持分页
- 评论互动：访客提交评论（默认待审核）、审核通过后展示、蜜罐 + 限流防刷
- 暗色模式：跟随系统偏好，可手动切换并记忆
- 关于页面：作者资料、联系方式与 Markdown 介绍
- SEO：动态 `title` / `description`、Open Graph、语义化结构

### 管理后台（`/admin`）

- 管理员登录鉴权：scrypt 密码哈希、服务端会话、HttpOnly Cookie
- 数据总览：文章 / 评论 / 浏览量统计、近 14 天访问趋势图、热门文章、最新评论
- 文章管理：搜索、状态筛选、分类筛选、分页、置顶、发布 / 草稿切换、删除
- 文章编辑：Markdown 编辑器（工具栏 + 实时预览）、封面本地上传、摘要、分类、多标签
- 分类与标签：统一维护、行内编辑、删除前占用校验
- 评论审核：待审核 / 已通过 / 已拒绝筛选，一键通过、拒绝、删除
- 站点设置：站点信息、作者资料、分页数量、评论开关、页脚备案、关于页内容
- 修改密码：校验当前密码，更新后注销其他设备会话

---

## 二、快速开始

### 环境要求

- Node.js **>= 22.5.0**（使用内置 `node:sqlite`；推荐 Node.js 24 LTS）
- npm 10+

### 本地运行

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（可选，不配置会使用默认值）
cp .env.example .env        # Windows: copy .env.example .env

# 3. 启动开发服务
npm run dev
```

打开 <http://localhost:3000>，后台入口 <http://localhost:3000/admin>。

**默认管理员账号**

| 用户名 | 密码 |
| --- | --- |
| `admin` | `Admin@123456` |

> 首次启动会自动创建 `data/blog.db` 并写入管理员账号、演示文章与评论。默认账号仅在数据库为空时使用环境变量创建；登录后请到「站点设置 → 修改登录密码」立即修改密码。

### 生产构建

```bash
npm run build
npm start
```

默认监听 3000 端口，可通过 `PORT=3100 npm start` 修改。

---

## 三、目录结构

```text
.
├── data/                        # SQLite 数据库（运行时生成，已忽略提交）
│   └── blog.db
├── public/
│   ├── covers/                  # 演示文章封面（SVG）
│   ├── uploads/                 # 后台上传的图片（需持久化）
│   ├── avatar.svg
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── (site)/              # 前台路由组
│   │   │   ├── page.tsx         # 首页
│   │   │   ├── posts/[slug]/    # 文章详情
│   │   │   ├── categories/      # 分类列表与分类文章
│   │   │   ├── tags/            # 标签云与标签文章
│   │   │   ├── search/          # 搜索
│   │   │   └── about/           # 关于
│   │   ├── admin/
│   │   │   ├── login/           # 登录页（独立布局）
│   │   │   └── (panel)/         # 后台受保护区域
│   │   ├── api/                 # 接口（认证 / 内容 / 上传）
│   │   ├── layout.tsx           # 根布局与全局元信息
│   │   └── globals.css          # 设计令牌、组件样式、Markdown 样式
│   ├── components/
│   │   ├── site/                # 前台组件
│   │   ├── admin/               # 后台组件
│   │   └── icons.tsx            # 内联 SVG 图标库
│   └── lib/
│       ├── db.ts                # 数据库连接与建表
│       ├── seed.ts              # 演示数据
│       ├── auth.ts              # 会话与密码
│       ├── password.ts          # scrypt 哈希
│       ├── queries.ts           # 数据查询与写入
│       ├── markdown.ts          # Markdown → 安全 HTML + 目录
│       ├── api.ts               # 接口工具、限流、同源校验
│       ├── settings.ts          # 站点配置读写
│       ├── defaults.ts          # 默认配置
│       └── utils.ts             # 日期、slug、阅读时长等
├── Dockerfile
├── docker-compose.yml
└── next.config.ts               # 安全响应头
```

---

## 四、环境变量

复制 `.env.example` 为 `.env` 后按需修改：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `SITE_URL` | `http://localhost:3000` | 站点访问地址，用于 canonical / Open Graph |
| `ADMIN_USERNAME` | `admin` | 首次初始化数据库时创建的管理员用户名 |
| `ADMIN_PASSWORD` | `Admin@123456` | 首次初始化数据库时创建的管理员密码（至少 6 位） |
| `DATA_DIR` | `./data` | SQLite 数据库目录，可指向持久化磁盘 |

> `ADMIN_*` 只在 `admins` 表为空时生效。修改已有站点的密码请使用后台「站点设置 → 修改登录密码」。

---

## 五、数据库设计

数据库为单文件 SQLite（默认 `data/blog.db`），开启 WAL 与外键约束。建表语句见 [`src/lib/db.ts`](src/lib/db.ts)。

### 数据表

| 表 | 作用 | 关键字段 |
| --- | --- | --- |
| `admins` | 管理员账号 | `username` 唯一、`password_hash`（scrypt） |
| `sessions` | 登录会话 | `token_hash` 唯一、`admin_id`、`expires_at` |
| `categories` | 文章分类 | `name` / `slug` 唯一、`color`、`sort_order` |
| `tags` | 文章标签 | `name` / `slug` 唯一 |
| `posts` | 文章 | `slug` 唯一、`status`（published/draft）、`pinned`、`views`、`category_id` |
| `post_tags` | 文章-标签多对多 | 联合主键 `(post_id, tag_id)`，级联删除 |
| `comments` | 评论 | `status`（pending/approved/rejected）、`post_id`、`ip` |
| `post_views` | 浏览明细 | 用于后台近 14 天趋势统计 |
| `settings` | 站点配置 | 键值对，见 `DEFAULT_SETTINGS` |

### 关系与约束

- `posts.category_id → categories.id`：`ON DELETE SET NULL`，删除分类不会删除文章。
- `post_tags.post_id → posts.id`、`post_tags.tag_id → tags.id`：均级联删除。
- `comments.post_id → posts.id`：级联删除，删除文章会清理其评论与浏览记录。
- `sessions.admin_id → admins.id`：级联删除。
- 索引：文章状态 + 创建时间、评论状态 + 创建时间、浏览记录时间等。

### 核心字段示例

```sql
CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  cover TEXT NOT NULL DEFAULT '',
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  pinned INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  ip TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
```

时间统一以 ISO 8601 字符串存储（UTC），展示时按 `Asia/Shanghai` 格式化。

---

## 六、接口一览

所有写操作要求同源请求；`/api/admin/*` 需要有效管理员会话。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 管理员登录（限流 8 次 / 10 分钟 / IP） |
| POST | `/api/auth/logout` | 退出登录 |
| POST | `/api/comments` | 提交评论（默认待审核，限流） |
| POST | `/api/views` | 记录文章浏览 |
| GET | `/api/admin/posts` | 文章列表（含草稿、搜索、筛选、分页） |
| POST | `/api/admin/posts` | 新建文章 |
| PUT / PATCH / DELETE | `/api/admin/posts/:id` | 更新 / 状态与置顶 / 删除 |
| POST | `/api/admin/categories` | 新建分类 |
| PUT / DELETE | `/api/admin/categories/:id` | 更新 / 删除分类 |
| POST | `/api/admin/tags` | 新建标签 |
| PUT / DELETE | `/api/admin/tags/:id` | 更新 / 删除标签 |
| GET | `/api/admin/comments` | 评论列表与状态统计 |
| PATCH / DELETE | `/api/admin/comments/:id` | 审核状态 / 删除评论 |
| PUT | `/api/admin/settings` | 保存站点配置 |
| PUT | `/api/admin/password` | 修改管理员密码 |
| POST | `/api/admin/preview` | Markdown 预览渲染 |
| POST | `/api/upload` | 上传图片（JPG/PNG/WebP/GIF，≤5MB） |

---

## 七、安全机制

- **密码存储**：`scrypt` + 随机盐，恒定时间比较；不保存明文。
- **会话**：随机 32 字节令牌，仅把 SHA-256 存入数据库；Cookie 为 `HttpOnly`、`SameSite=Lax`，HTTPS 下自动 `Secure`；有效期 7 天。
- **登录防爆破**：按 IP 限流；错误提示不区分用户名 / 密码。
- **CSRF 防护**：Cookie 采用 `SameSite=Lax`，写接口额外校验 `Origin` 与 `Host` 同源。
- **输出安全**：Markdown 先经 `marked` 渲染，再由 `xss` 白名单净化；评论以纯文本输出。
- **上传安全**：白名单 MIME + 文件头 Magic Number 校验、随机文件名、5MB 限制、禁止 SVG。
- **输入校验**：标题、摘要、正文、slug、颜色、URL、分页参数等均有长度与格式约束；SQL 全部参数化。
- **响应头**：`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`，并关闭 `X-Powered-By`。
- **后台隔离**：`/admin/(panel)` 布局统一校验会话；接口返回 401 前不泄露数据。

> 说明：登录限流为单进程内存实现，适合单机部署。若做多实例水平扩展，请替换为 Redis 等共享存储。

---

## 八、部署指南

### 方案 A：Docker Compose（推荐）

```bash
# 1. 准备环境变量（可选）
cp .env.example .env

# 2. 构建并启动
docker compose up -d --build

# 3. 查看日志
docker compose logs -f
```

访问 `http://服务器IP:3000`，首次启动会自动初始化数据库。`docker-compose.yml` 已将 `data` 与 `public/uploads` 挂载到宿主机，重建容器不会丢失数据。

> Linux 主机使用绑定挂载时，如遇到数据库或上传写入权限错误，请先为挂载目录授权容器内用户（UID 1001）：
>
> ```bash
> mkdir -p data public/uploads
> sudo chown -R 1001:1001 data public/uploads
> ```

修改管理员初始密码：删除 `data/blog.db` 后，在 `.env` 中设置 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 再启动（会同时丢失演示数据），或登录后台在「站点设置」中修改密码。

### 方案 B：Node.js 直接部署

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

建议使用 PM2 守护：

```bash
npm i -g pm2
pm2 start npm --name blog -- start
pm2 save
pm2 startup
```

### Nginx 反向代理 + HTTPS

```nginx
server {
    listen 80;
    server_name blog.example.com;

    # 允许上传最大 5MB 图片
    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache_valid 200 30d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

HTTPS 可使用 certbot：

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d blog.example.com
```

> 反向代理需透传 `X-Forwarded-Proto`，登录 Cookie 才会在 HTTPS 下自动加上 `Secure`。

### 数据持久化与备份

需要备份的只有两处：

- `data/`：SQLite 数据库（含 WAL 文件 `blog.db-wal` / `blog.db-shm`）
- `public/uploads/`：后台上传的图片

推荐停服或使用 SQLite 在线备份后打包：

```bash
sqlite3 data/blog.db ".backup 'backup/blog-$(date +%F).db'"
tar -czf backup/uploads-$(date +%F).tar.gz public/uploads
```

恢复时停止服务，替换上述目录后重启即可。

---

## 九、常见问题

**1. 启动报 `node:sqlite` 找不到？**  
Node.js 版本过低。请升级到 22.5+，推荐 24 LTS。

**2. 上传图片后刷新 404？**  
确认 `public/uploads` 目录存在且进程有写权限；Docker 部署需挂载该目录。

**3. 登录后立刻又回到登录页？**  
通常是反向代理未正确设置 `Host` / `X-Forwarded-Proto`，或通过 IP 与域名混用访问导致 Cookie 域不一致。

**4. 想恢复演示数据？**  
停止服务，删除 `data/blog.db`（及 `-wal` / `-shm`）后重启，会重新初始化演示内容与默认管理员。

**5. 如何修改站点名称、备案号、评论开关？**  
登录后台 →「站点设置」，保存后前台立即生效，无需重新构建。

**6. 评论为什么不直接显示？**  
新评论默认进入待审核状态，需在「评论审核」中通过后展示，以避免垃圾内容。

---

## 十、交付说明

- 前端视觉与交互参考 `https://www.bagekeji.com/blog`，未复制其品牌素材、文案或私有代码；演示封面为项目内生成的 SVG。
- 演示数据仅用于展示效果，可在后台删除或通过重建数据库清空。
- 若用于正式上线，请替换站点名称、作者信息、备案号、默认密码，并按需配置 HTTPS。
