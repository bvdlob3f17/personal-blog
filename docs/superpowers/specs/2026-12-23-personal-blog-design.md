# 专属个人博客设计文档（Next.js + Notion + Vercel）

## 1. 目标与边界

- **核心定位**：打造一个高颜值、零服务器成本、内容全掌控的现代化个人数字空间，集**技术文章、日常瞬间、作品集展示、关于我**于一体。
- **写作与部署流**：在 Notion（电脑/手机端）维护内容，Vercel 免费自动构建与托管，无需自备 VPS、MySQL 或 Redis。
- **明确不做（Non-Goals）**：不做自建数据库与 Web 管理后台（Notion 即后台）；不做多用户注册/权限体系；不依赖任何付费第三方服务。
- **避坑红线（Anti-Goals）**：绝不出现 Notion 图片 1 小时后 `403` 裂图；视觉精致但不喧宾夺主、不牺牲长文阅读体验；不使用易失效的非官方 Notion 私有抓取接口。

## 2. 方案对比与选型结论

| 方案 | 权衡 | 结论 |
| :--- | :--- | :--- |
| **A. 专属定制 Next.js (App Router) + 官方 Notion API** | 文章/瞬间/作品集全一等公民；内置图片代理根治过期；ISR + 按需刷新，发“瞬间”生效快；视觉与代码完全自主可控 | **已选定** |
| B. 开源 `NotionNext` 二次配置 | 上手快，但偏传统文章博客、多主题包袱重、作品集与瞬间不易深度定制、底层依赖非官方接口 | 放弃 |
| C. Astro + 官方 Notion API 纯静态 | 首屏最快，但每次发日常瞬间需重新触发全站构建，不够即时 | 放弃 |

## 3. 视觉与交互设计（现代轻奢 · Bento 卡片风）

- **整体调性**：融合 ThriveX 的年轻现代高颜值与 Linear 的精致克制——大圆角 Bento 网格、微弱玻璃拟态与细腻边框层次、柔和氛围光晕、亮/暗双模式平滑切换。
- **排版与动效**：中英混排清晰舒适（Sans 正文 + 等宽代码字体），使用 Framer Motion 提供克制的入场与悬浮弹簧微动效，长文阅读页收敛装饰、聚焦排版。
- **五大页面骨架**：
  1. **首页 (`/`)**：悬浮半透明顶栏 + Bento 网格聚合（个人名片 Hero、站点数据统计卡、最新一条瞬间速览、精选作品集卡片、最新文章列表）。
  2. **技术文章 (`/blog` & `/blog/[slug]`)**：分类 Tab + 标签筛选 + 置顶高亮；详情页支持右侧吸顶目录（TOC 滚动联动）、Shiki 代码高亮与一键复制、KaTeX 数学公式、Callout 提示框、图片点击放大预览、上下篇导航与 **Giscus 评论**。
  3. **日常瞬间 (`/moments`)**：轻量时间线/卡片流，支持文字、多图九宫格预览（带灯箱放大）、心情/主题标签与发布时间。
  4. **作品集 (`/projects`)**：可按状态/标签筛选的 Bento 网格，展示封面预览、项目简介、状态角标（`Live` / `Open Source` / `WIP`）、技术栈标签、在线预览与 GitHub 链接。
  5. **关于与友链 (`/about`)**：个人简介、技术栈 Bento 标签、经历时间线、社交名片与友链展示。
- **全局体验**：`Cmd/Ctrl + K` 全局快捷搜索（同时搜文章、瞬间、作品集）、RSS (`/rss.xml`)、Sitemap (`/sitemap.xml`)、Robots 与动态 SEO Meta。

## 4. 技术架构与关键设计

- **核心技术栈**：Next.js (App Router) + React + TypeScript + Tailwind CSS v4 + Framer Motion + Lucide Icons + `next-themes` + `@notionhq/client` (v5+) + Shiki + KaTeX（使用 `npm` 管理依赖）。
- **Notion 3 张数据库 Schema**：
  - **`Posts`（文章）**：`Title`、`Slug`、`Status`（`Published`/`Draft`）、`Category`、`Tags`、`Summary`、`Cover`、`Pinned`、`PublishedAt`
  - **`Moments`（瞬间）**：`Title`、`Content`、`Status`、`Tags`、`Images`、`PublishedAt`
  - **`Projects`（作品集）**：`Name`、`Description`、`Status`、`Stage`、`TechStack`、`Cover`、`DemoUrl`、`RepoUrl`、`Featured`、`Order`
- **根治 Notion 图片 1 小时过期（`/api/notion-image`）**：
  - 页面中不直接输出带签名的临时 S3 链接，统一映射为 `/api/notion-image?type=block|cover|prop&id=<uuid>`。
  - 路由校验合法 Notion UUID（防止 SSRF），按需获取新鲜签名链接并流式返回，附带 `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800`。
- **数据更新策略**：ISR（每 5 分钟自动后台增量更新）+ `/api/revalidate?secret=...` 手动/Webhook 按需刷新。
- **开箱即用双模式**：未填 Notion 环境变量时自动展示高质量中文示例数据与本地 SVG 作品图，填入后无缝切换为真实 Notion 内容。
- **个人信息集中配置**：`src/config/site.ts` 集中维护站名、昵称、头像、简介、社交链接、技术栈、经历时间线、友链及 Giscus 配置。

## 5. 默认工程决策

1. 包管理器：`npm`（系统未安装 `pnpm`）。
2. 评论系统：免费 Giscus（基于 GitHub Discussions），未配置时自动隐藏。
3. 占位信息：使用高质感默认站名与个人简介，上线前修改 `src/config/site.ts` 即可。
4. 交付物：完整源码、测试、以及含 Notion 建表与 Vercel 部署保姆级指南的 `README.md`。
