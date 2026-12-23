# Atelier · 专属个人数字花园（Next.js + Notion + Vercel）

一套现代轻奢 **Bento 卡片风** 的个人博客、日常瞬间与作品集系统：

- **写作零门槛**：在 Notion（电脑 / 手机）里管理 **文章、瞬间、作品集** 3 张数据库表
- **托管零成本**：直接部署到 **Vercel 免费版**，无需自备 VPS、MySQL 或 Redis
- **根治 Notion 裂图**：内置 `/api/notion-image` 安全图片代理 + Edge CDN 长效缓存，直接往 Notion 里拖图即可，告别 1 小时后 `403` 失效
- **开箱即用双模式**：未填写 Notion 环境变量前自动展示内置高质量中文示例数据，填入后无缝切换为你的真实内容

---

## 核心页面与能力

- **首页 (`/`)**：非对称 Bento Hero 网格（个人名片 + 数字花园概览 + 最新瞬间 + 精选作品 + 最新文章）
- **文章 (`/blog` & `/blog/[slug]`)**：分类 Tab、标签筛选、关键词搜索、置顶高亮、吸顶目录（TOC）、Shiki 亮暗双主题代码高亮（带一键复制）、KaTeX 数学公式、Callout / Toggle / Table / 图片灯箱、上下篇导航、Giscus 评论
- **瞬间 (`/moments`)**：标签筛选 + 时间线卡片流 + 多图网格与全屏灯箱预览
- **作品集 (`/projects`)**：阶段筛选（`Live` / `Open Source` / `WIP`）+ 封面卡片 + 在线预览 / GitHub 链接
- **关于 (`/about`)**：个人介绍、技术栈矩阵、经历时间线、社交链接与友情链接
- **全局体验**：亮/暗双模式平滑切换、`⌘K / Ctrl+K` 全局搜索、`/rss.xml`、`/sitemap.xml`、`/robots.txt`

---

## 一、本地启动与个性化定制

```bash
npm install
npm run dev
```

打开 <http://localhost:3000> 即可预览完整示例效果。

修改个人信息（站名、昵称、头像、简介、社交链接、技术栈、经历、友链）只需编辑一个文件：

```
src/config/site.ts
```

---

## 二、Notion 接入保姆级步骤（约 3 分钟）

### 第 1 步：创建 Notion Integration 并获取 Token

1. 打开 [Notion Integrations](https://www.notion.so/profile/integrations)，点击 **New integration**。
2. 填写名称（如 `Personal Blog`），选择你的工作区，保持 **Read content** 权限即可。
3. 创建后复制 **Internal Integration Secret**（即 `NOTION_TOKEN`）。

### 第 2 步：在 Notion 创建 3 张数据库表

字段名区分大小写，也可以按表格中括号里的中文名创建（程序已兼容英文和常用中文列名）：

#### 1. `Posts`（文章表 · 必填）

| 属性名 | Notion 字段类型 | 说明 |
| :--- | :--- | :--- |
| `Title` | Title | 文章标题 |
| `Slug` | Text | 自定义 URL 路径（留空自动用页面 ID） |
| `Status` | Select / Status | `Published`（或 `已发布`）才会在网站显示 |
| `Category` | Select | 分类，如 `架构实践`、`设计工程` |
| `Tags` | Multi-select | 标签列表 |
| `Summary` | Text | 摘要（用于列表卡片与 SEO） |
| `Cover` | Files & media | 封面图（也支持直接使用 Notion 页面 Cover） |
| `Pinned` | Checkbox | 是否置顶 |
| `PublishedAt` | Date | 发布时间（留空默认用创建时间） |

#### 2. `Moments`（日常瞬间表 · 可选）

| 属性名 | Notion 字段类型 | 说明 |
| :--- | :--- | :--- |
| `Title` | Title | 短标题（可选） |
| `Content` | Text | 瞬间正文内容 |
| `Status` | Select / Status | `Published`（或 `已发布`）才显示 |
| `Tags` | Multi-select | 标签，如 `日常`、`设计` |
| `Images` | Files & media | 配图（支持多图） |
| `PublishedAt` | Date | 发布时间 |

#### 3. `Projects`（作品集表 · 可选）

| 属性名 | Notion 字段类型 | 说明 |
| :--- | :--- | :--- |
| `Name` | Title | 项目名称 |
| `Description` | Text | 一句话简介 |
| `Status` | Select / Status | `Published`（或 `已发布`）才显示 |
| `Stage` | Select | `Live` / `Open Source` / `WIP` |
| `TechStack` | Multi-select | 技术栈标签 |
| `Cover` | Files & media | 封面图（或页面 Cover） |
| `DemoUrl` | URL | 在线预览地址 |
| `RepoUrl` | URL | GitHub 仓库地址 |
| `Featured` | Checkbox | 是否展示在首页「精选作品」 |
| `Order` | Number | 排序权重（越小越靠前） |

### 第 3 步：授权数据库并复制 Database ID

1. 分别打开上述 3 张数据库页面 → 右上角 `···` → **Connections / 添加连接** → 选中你刚创建的 Integration。
2. 从浏览器地址栏复制每张表的 ID（32 位十六进制字符串）：
   `https://www.notion.so/你的工作区/<这里的32位字符就是Database_ID>?v=...`
   > 备注：本系统已兼容 `@notionhq/client` v5 的 Data Sources 架构，直接填 Database ID 或 Data Source ID 均可自动解析。

---

## 三、部署到 Vercel（免费）

1. 将本仓库推送到你的 GitHub。
2. 登录 [Vercel](https://vercel.com) → **Add New... → Project** → 导入该仓库。
3. 在 **Environment Variables** 中添加环境变量（参考 `.env.example`）：

| 变量名 | 是否必填 | 说明 |
| :--- | :--- | :--- |
| `NOTION_TOKEN` | 接 Notion 时必填 | Notion Integration Secret |
| `NOTION_POSTS_DB_ID` | 接 Notion 时必填 | `Posts` 数据库 ID |
| `NOTION_MOMENTS_DB_ID` | 可选 | `Moments` 数据库 ID |
| `NOTION_PROJECTS_DB_ID` | 可选 | `Projects` 数据库 ID |
| `REVALIDATE_SECRET` | 推荐 | 任意随机字符串，用于手动触发秒级刷新 |
| `NEXT_PUBLIC_SITE_URL` | 推荐 | 你的正式域名，如 `https://your-blog.vercel.app` |
| `NEXT_PUBLIC_GISCUS_REPO` | 可选 | 开启 Giscus 评论的 GitHub 仓库（如 `user/repo`） |
| `NEXT_PUBLIC_GISCUS_REPO_ID` | 可选 | 从 [giscus.app](https://giscus.app/zh-CN) 获取 |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | 可选 | 评论分类名，如 `General` |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | 可选 | 评论分类 ID |

4. 点击 **Deploy** 等待约 1 分钟即可上线！

### 内容更新机制

- **自动更新（ISR）**：所有页面每 **5 分钟**自动向 Notion 同步最新内容。
- **手动秒级刷新**：访问以下地址即可立即清空缓存并拉取最新数据：
  ```
  https://你的域名/api/revalidate?secret=你的REVALIDATE_SECRET
  ```

---

## 四、常用命令

```bash
npm run dev     # 本地开发
npm test        # 运行 Vitest 单元测试
npm run lint    # ESLint 代码检查
npm run build   # 生产构建
npm start       # 启动生产服务
```
