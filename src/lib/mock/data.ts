import type {
  MomentItem,
  NotionBlockNode,
  PostDetail,
  PostSummary,
  ProjectItem,
  RichTextSegment,
  TocItem,
} from '@/types/content';
import { highlightCode } from '@/lib/shiki';
import { renderMath } from '@/lib/katex';
import { calculateReadingTime } from '@/lib/utils';

const defaultAnnotations = {
  bold: false,
  italic: false,
  strikethrough: false,
  underline: false,
  code: false,
  color: 'default',
};

function t(
  plainText: string,
  opts?: Partial<RichTextSegment['annotations']> & { href?: string | null }
): RichTextSegment {
  const { href = null, ...ann } = opts || {};
  return {
    type: 'text',
    plainText,
    href,
    annotations: { ...defaultAnnotations, ...ann },
  };
}

function inlineMath(expression: string): RichTextSegment {
  return {
    type: 'equation',
    plainText: expression,
    expression,
    mathHtml: renderMath(expression, false),
    annotations: { ...defaultAnnotations },
  };
}

export const MOCK_POST_SUMMARIES: PostSummary[] = [
  {
    id: 'mock-post-1',
    slug: 'nextjs-notion-edge-proxy',
    title: '用 Next.js + 官方 Notion API 搭建零成本永不裂图博客',
    summary:
      '拆解 Notion v5 Data Sources 查询接口、S3 临时图片链接 1 小时过期痛点，以及如何用 Vercel Edge CDN 代理实现免费高速缓存。',
    category: '架构实践',
    tags: ['Next.js', 'Notion API', 'Vercel', 'Edge Cache'],
    cover: '/images/demo/cover-notion.svg',
    pinned: true,
    publishedAt: '2026-12-20T10:30:00+08:00',
    readingTime: 6,
  },
  {
    id: 'mock-post-2',
    slug: 'bento-grid-motion-craft',
    title: 'Bento 卡片与细腻弹簧微动效：打造现代轻奢个人站',
    summary:
      '从 ThriveX 与 Linear 的界面层次出发，聊聊圆角节奏、玻璃拟态边框、亮暗双模式对比度，以及克制且流畅的 Framer Motion 交互。',
    category: '设计工程',
    tags: ['UI Design', 'Tailwind CSS', 'Framer Motion'],
    cover: '/images/demo/cover-bento.svg',
    pinned: false,
    publishedAt: '2026-12-12T16:15:00+08:00',
    readingTime: 5,
  },
  {
    id: 'mock-post-3',
    slug: 'typescript-patterns-in-production',
    title: '生产级 TypeScript 模式：让状态流转与 API 边界更可靠',
    summary:
      '总结实际工程中最有用的可辨识联合类型、Result 返回值建模与运行时边界校验策略，告别到处兜底的防御式空判。',
    category: '工程实践',
    tags: ['TypeScript', 'Architecture', 'Best Practices'],
    cover: '/images/demo/cover-perf.svg',
    pinned: false,
    publishedAt: '2026-11-28T09:00:00+08:00',
    readingTime: 4,
  },
];

export const MOCK_MOMENTS: MomentItem[] = [
  {
    id: 'mock-moment-1',
    title: '新博客上线筹备',
    content:
      '把 Notion 三张表接好之后突然觉得写作门槛降到了零：手机上拍一张夕阳、打两行字，过几分钟就自动出现在时间线里。以后尽量多记一些真实的小碎片。',
    tags: ['日常', '独立开发'],
    images: ['/images/demo/moment-1.svg'],
    publishedAt: '2026-12-22T18:40:00+08:00',
  },
  {
    id: 'mock-moment-2',
    title: '周末咖啡与草图',
    content:
      '试了五版 Bento 网格的留白和圆角比例，最终还是觉得「克制的发丝边框 + 微弱环境光」最耐看，亮色像纸面卡片，暗色像黑曜石面板。',
    tags: ['设计', 'UI'],
    images: ['/images/demo/moment-2.svg'],
    publishedAt: '2026-12-18T14:20:00+08:00',
  },
  {
    id: 'mock-moment-3',
    title: '关于 Shiki 双主题高亮',
    content:
      '切到 defaultColor: false 再配合 CSS 变量映射 light/dark 两套配色，切换主题时代码块零闪烁，观感一下高级了很多。',
    tags: ['前端', '笔记'],
    images: [],
    publishedAt: '2026-12-10T21:05:00+08:00',
  },
  {
    id: 'mock-moment-4',
    title: '今年的一条小原则',
    content:
      '能用免费托管 + 无状态边缘缓存解决的问题，就不要急着买服务器和维护数据库。把精力留给内容和产品本身。',
    tags: ['思考'],
    images: ['/images/demo/cover-bento.svg', '/images/demo/cover-notion.svg'],
    publishedAt: '2026-12-01T11:30:00+08:00',
  },
];

export const MOCK_PROJECTS: ProjectItem[] = [
  {
    id: 'mock-project-1',
    name: 'Atelier Blog',
    description:
      '基于 Next.js App Router + 官方 Notion API 打造的高颜值个人数字花园，内置 Edge 图片防过期代理、⌘K 全局搜索与双主题 Bento 布局。',
    stage: 'Open Source',
    techStack: ['Next.js', 'TypeScript', 'Notion API', 'Tailwind CSS'],
    cover: '/images/demo/project-1.svg',
    demoUrl: 'https://vercel.com',
    repoUrl: 'https://github.com',
    featured: true,
    order: 1,
  },
  {
    id: 'mock-project-2',
    name: 'PromptFlow CLI',
    description:
      '面向日常研发的轻量命令行工作流工具，把常用的代码审查、PR 摘要与变更日志模板收拢到一套可版本化的 YAML 配置里。',
    stage: 'Open Source',
    techStack: ['Node.js', 'TypeScript', 'CLI'],
    cover: '/images/demo/project-2.svg',
    repoUrl: 'https://github.com',
    featured: true,
    order: 2,
  },
  {
    id: 'mock-project-3',
    name: 'SnapPalette',
    description:
      '实时调配玻璃拟态、网格渐变与 WCAG 对比度的设计 Token 小工具，一键导出 Tailwind CSS v4 变量配置。',
    stage: 'Live',
    techStack: ['React', 'Tailwind v4', 'Framer Motion'],
    cover: '/images/demo/project-3.svg',
    demoUrl: 'https://vercel.com',
    featured: true,
    order: 3,
  },
  {
    id: 'mock-project-4',
    name: 'MarkLens',
    description:
      '正在打磨中的 Markdown 与 Notion 双栏预览插件，主打零配置数学公式、双向链接与长文可读性检查。',
    stage: 'WIP',
    techStack: ['TypeScript', 'Shiki', 'KaTeX'],
    cover: '/images/demo/project-4.svg',
    repoUrl: 'https://github.com',
    featured: false,
    order: 4,
  },
];

async function buildMockPostContent(slug: string): Promise<{
  blocks: NotionBlockNode[];
  toc: TocItem[];
  plainText: string;
}> {
  if (slug === 'nextjs-notion-edge-proxy') {
    const proxyCode = `// src/app/api/notion-image/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const id = searchParams.get('id');

  if (!id || !isValidNotionId(id)) {
    return new Response('Invalid Notion ID', { status: 400 });
  }

  const freshUrl = await resolveFreshNotionImageUrl(type, id);
  const upstream = await fetch(freshUrl);

  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}`;

    const dsCode = `const db = await client.databases.retrieve({
  database_id: process.env.NOTION_POSTS_DB_ID!,
});
const dataSourceId = db.data_sources?.[0]?.id;

const response = await client.dataSources.query({
  data_source_id: dataSourceId,
  page_size: 100,
});`;

    const toc: TocItem[] = [
      { id: 'why-notion-images-expire', text: '为什么 Notion 图片会过期？', level: 2 },
      { id: 'edge-proxy-design', text: 'Edge 图片代理方案设计', level: 2 },
      { id: 'notion-v5-datasources', text: '适配 Notion SDK v5 Data Sources', level: 2 },
      { id: 'caching-and-cost', text: '缓存命中率与免费额度估算', level: 2 },
    ];

    const blocks: NotionBlockNode[] = [
      {
        id: 'b1',
        type: 'callout',
        icon: '💡',
        richText: [
          t('你正在浏览的是内置示例文章。填入 '),
          t('NOTION_TOKEN', { code: true }),
          t(' 和 '),
          t('NOTION_POSTS_DB_ID', { code: true }),
          t(' 环境变量后，站点会自动切换为你自己在 Notion 中撰写的内容。'),
        ],
      },
      {
        id: 'b2',
        type: 'heading_2',
        headingId: 'why-notion-images-expire',
        richText: [t('为什么 Notion 图片会过期？')],
      },
      {
        id: 'b3',
        type: 'paragraph',
        richText: [
          t('直接拖拽上传到 Notion 的图片，底层存储在 AWS S3 上，API 返回的是带签名参数的临时链接（'),
          t('X-Amz-Expires=3600', { code: true }),
          t('）。如果你把这条 URL 直接写进 ISR 或静态 HTML，'),
          t('1 小时后所有访客看到的都会是 403 裂图', { bold: true }),
          t('。'),
        ],
      },
      {
        id: 'b4',
        type: 'heading_2',
        headingId: 'edge-proxy-design',
        richText: [t('Edge 图片代理方案设计')],
      },
      {
        id: 'b5',
        type: 'paragraph',
        richText: [
          t('核心思路很简单：'),
          t('HTML 里永远不存会过期的 S3 签名链接', { bold: true }),
          t('，而是统一映射为稳定的站内代理路由 '),
          t('/api/notion-image?type=block&id=<uuid>', { code: true }),
          t('，由服务端按需获取新鲜地址并交给 Vercel Edge CDN 长时间缓存。'),
        ],
      },
      {
        id: 'b6',
        type: 'code',
        language: 'typescript',
        code: proxyCode,
        highlightedHtml: await highlightCode(proxyCode, 'typescript'),
      },
      {
        id: 'b7',
        type: 'bulleted_list_item',
        richText: [t('安全性：', { bold: true }), t('严格校验合法 Notion UUID，彻底杜绝 SSRF 任意地址代理。')],
      },
      {
        id: 'b8',
        type: 'bulleted_list_item',
        richText: [t('零额外费用：', { bold: true }), t('配合 '), t('images: { unoptimized: true }', { code: true }), t('，不消耗 Vercel 免费版 Image Optimization 额度。')],
      },
      {
        id: 'b9',
        type: 'heading_2',
        headingId: 'notion-v5-datasources',
        richText: [t('适配 Notion SDK v5 Data Sources')],
      },
      {
        id: 'b10',
        type: 'paragraph',
        richText: [
          t('在最新的 '),
          t('@notionhq/client v5', { code: true }),
          t(' 中，旧的 '),
          t('databases.query', { code: true }),
          t(' 已被 '),
          t('dataSources.query', { code: true }),
          t(' 取代。我们做了一层自动解析缓存，用户依然只需填写熟悉的 Database ID：'),
        ],
      },
      {
        id: 'b11',
        type: 'code',
        language: 'typescript',
        code: dsCode,
        highlightedHtml: await highlightCode(dsCode, 'typescript'),
      },
      {
        id: 'b12',
        type: 'heading_2',
        headingId: 'caching-and-cost',
        richText: [t('缓存命中率与免费额度估算')],
      },
      {
        id: 'b13',
        type: 'paragraph',
        richText: [
          t('假设某篇文章包含 '),
          inlineMath('n'),
          t(' 张图片，边缘缓存时长为 '),
          inlineMath('T = 86400\\text{s}'),
          t('，则每天每张图对 Notion API 的回源请求次数约为：'),
        ],
      },
      {
        id: 'b14',
        type: 'equation',
        expression: 'R_{\\text{origin}} \\approx \\frac{n \\cdot N_{\\text{POP}}}{T / \\Delta t} \\ll R_{\\text{visitor}}',
        mathHtml: renderMath(
          'R_{\\text{origin}} \\approx \\frac{n \\cdot N_{\\text{POP}}}{T / \\Delta t} \\ll R_{\\text{visitor}}',
          true
        ),
      },
      {
        id: 'b15',
        type: 'quote',
        richText: [
          t('把复杂的缓存与防过期细节藏在基础设施里，写作体验才能回归纯粹：打开 Notion，写字，拖图，发布。'),
        ],
      },
    ];

    return {
      blocks,
      toc,
      plainText: '为什么 Notion 图片会过期 Edge 图片代理方案设计 Notion SDK v5 Data Sources 缓存命中率',
    };
  }

  if (slug === 'bento-grid-motion-craft') {
    const cssCode = `@custom-variant dark (&:where(.dark, .dark *));

.bento-card {
  border-radius: 1.5rem;
  backdrop-filter: blur(20px);
  box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.5) inset;
}`;
    const toc: TocItem[] = [
      { id: 'visual-hierarchy', text: 'Bento 网格的视觉节奏', level: 2 },
      { id: 'dark-light-contrast', text: '亮暗双模式与玻璃拟态', level: 2 },
      { id: 'restrained-motion', text: '克制的弹簧微动效原则', level: 2 },
    ];
    const blocks: NotionBlockNode[] = [
      {
        id: 'm1',
        type: 'heading_2',
        headingId: 'visual-hierarchy',
        richText: [t('Bento 网格的视觉节奏')],
      },
      {
        id: 'm2',
        type: 'paragraph',
        richText: [
          t('好的 Bento 布局不是把所有方块平均切分，而是通过 '),
          t('7:5 / 8:4 的非对称主次关系', { bold: true }),
          t(' 建立清晰的视觉第一落点：先看到你是谁，再自然滑向你的精选作品与近期思考。'),
        ],
      },
      {
        id: 'm3',
        type: 'image',
        imageUrl: '/images/demo/cover-bento.svg',
        caption: [t('现代轻奢 Bento 网格层次示意')],
      },
      {
        id: 'm4',
        type: 'heading_2',
        headingId: 'dark-light-contrast',
        richText: [t('亮暗双模式与玻璃拟态')],
      },
      {
        id: 'm5',
        type: 'code',
        language: 'css',
        code: cssCode,
        highlightedHtml: await highlightCode(cssCode, 'css'),
      },
      {
        id: 'm6',
        type: 'callout',
        icon: '✨',
        richText: [
          t('在 Tailwind CSS v4 中，别忘了显式声明 '),
          t('@custom-variant dark', { code: true }),
          t('，才能让 '),
          t('next-themes', { code: true }),
          t(' 的 class 切换即时生效。'),
        ],
      },
      {
        id: 'm7',
        type: 'heading_2',
        headingId: 'restrained-motion',
        richText: [t('克制的弹簧微动效原则')],
      },
      {
        id: 'm8',
        type: 'numbered_list_item',
        richText: [t('首屏入场控制在 0.4s 内，避免让访客等待内容浮现。')],
      },
      {
        id: 'm9',
        type: 'numbered_list_item',
        richText: [t('长文详情页主动收敛装饰和动画，让阅读回到宁静专注。')],
      },
    ];
    return { blocks, toc, plainText: 'Bento 网格 亮暗双模式 玻璃拟态 弹簧微动效' };
  }

  const tsCode = `export type Result<T, E = Error> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export function parseStage(raw: string): Result<'Live' | 'Open Source' | 'WIP', string> {
  if (raw === 'Live' || raw === 'Open Source' || raw === 'WIP') {
    return { ok: true, data: raw };
  }
  return { ok: false, error: \`Unknown stage: \${raw}\` };
}`;
  const toc: TocItem[] = [
    { id: 'discriminated-unions', text: '用可辨识联合取代布尔地狱', level: 2 },
    { id: 'boundary-validation', text: '在系统边界完成数据归一化', level: 2 },
  ];
  const blocks: NotionBlockNode[] = [
    {
      id: 'p1',
      type: 'heading_2',
      headingId: 'discriminated-unions',
      richText: [t('用可辨识联合取代布尔地狱')],
    },
    {
      id: 'p2',
      type: 'paragraph',
      richText: [
        t('相比一堆 '),
        t('isLoading / isError / data?', { code: true }),
        t(' 的松散组合，可辨识联合类型能让编译器直接帮你证明每个分支都处理了不可能出现的状态。'),
      ],
    },
    {
      id: 'p3',
      type: 'code',
      language: 'typescript',
      code: tsCode,
      highlightedHtml: await highlightCode(tsCode, 'typescript'),
    },
    {
      id: 'p4',
      type: 'heading_2',
      headingId: 'boundary-validation',
      richText: [t('在系统边界完成数据归一化')],
    },
    {
      id: 'p5',
      type: 'to_do',
      checked: true,
      richText: [t('在 Mapper 层处理缺失的 Slug、Cover 或 Tags 字段')],
    },
    {
      id: 'p6',
      type: 'to_do',
      checked: true,
      richText: [t('把第三方 API 结构转换成本地稳定 Domain Types')],
    },
    {
      id: 'p7',
      type: 'to_do',
      checked: false,
      richText: [t('为关键边界行为补充 Vitest 单元测试')],
    },
  ];
  return { blocks, toc, plainText: '可辨识联合 Result 类型 系统边界数据归一化' };
}

export async function getMockPostDetail(slug: string): Promise<PostDetail | null> {
  const summary = MOCK_POST_SUMMARIES.find((p) => p.slug === slug);
  if (!summary) return null;
  const { blocks, toc, plainText } = await buildMockPostContent(slug);
  return {
    ...summary,
    readingTime: Math.max(summary.readingTime, calculateReadingTime(plainText)),
    blocks,
    toc,
  };
}
