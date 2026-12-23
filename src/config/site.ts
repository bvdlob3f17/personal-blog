export interface SocialLink {
  label: string;
  href: string;
  icon: 'github' | 'mail' | 'x' | 'rss';
}

export interface StackGroup {
  title: string;
  description: string;
  items: string[];
}

export interface TimelineItem {
  period: string;
  role: string;
  org: string;
  summary: string;
}

export interface FriendLink {
  name: string;
  url: string;
  description: string;
  avatarText: string;
  accent: string;
}

export const siteConfig = {
  name: 'Atelier',
  fullTitle: 'Atelier · 个人数字花园',
  author: 'Lin Chen',
  handle: '@atelier-dev',
  role: '全栈开发者 & 设计工程师',
  location: 'Shanghai, China',
  status: 'Building & Writing',
  heroHeadline: '构建优雅的数字产品，记录思考与日常微光。',
  heroBio:
    '这里是我长期打理的个人空间。我在 Notion 里写下工程实践、随手记下的灵感碎片，以及那些从 0 到 1 打造的小作品。',
  avatar: '/images/demo/avatar.svg',
  email: 'hello@example.com',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  copyrightYear: new Date().getFullYear(),
  nav: [
    { label: '文章', href: '/blog' },
    { label: '瞬间', href: '/moments' },
    { label: '作品', href: '/projects' },
    { label: '关于', href: '/about' },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com', icon: 'github' },
    { label: 'Email', href: 'mailto:hello@example.com', icon: 'mail' },
    { label: 'X / Twitter', href: 'https://x.com', icon: 'x' },
    { label: 'RSS', href: '/rss.xml', icon: 'rss' },
  ] satisfies SocialLink[],
  featuredStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Notion API', 'Vercel', 'Framer Motion'],
  aboutBio: [
    '我热衷于把严谨的工程架构与细腻的界面交互结合在一起。无论是设计一套高可读性的长文排版系统，还是优化一次微小的弹簧动效，都让我乐在其中。',
    '这个博客本身基于 Next.js App Router 与官方 Notion API 构建：我在 Notion 里写作与记录日常，所有页面通过 ISR 与 Edge 缓存自动更新，无需维护任何服务器。',
  ],
  stackGroups: [
    {
      title: '前端与交互',
      description: '专注现代 Web 体验与设计系统',
      items: ['React 19', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Astro'],
    },
    {
      title: '服务端与数据',
      description: '轻量、可靠、边缘优先',
      items: ['Node.js', 'Cloudflare Workers', 'PostgreSQL', 'Notion API', 'Redis', 'REST / GraphQL'],
    },
    {
      title: '效率与工具链',
      description: '顺手的创作与部署流',
      items: ['Vercel', 'GitHub Actions', 'Docker', 'Figma', 'Obsidian', 'Shiki'],
    },
  ] satisfies StackGroup[],
  timeline: [
    {
      period: '2024 — Now',
      role: '独立开发者 / 高级前端工程师',
      org: 'Personal Studio',
      summary: '聚焦开发者工具、AI 辅助写作工作流与高颜值 Web 产品设计与落地。',
    },
    {
      period: '2022 — 2024',
      role: '全栈研发工程师',
      org: 'Modern Cloud Labs',
      summary: '负责核心控制台架构升级、设计系统组件库建设与首屏性能治理。',
    },
    {
      period: '2020 — 2022',
      role: '前端工程师',
      org: 'Craft Interactive',
      summary: '参与多款内容型产品与跨端应用开发，沉淀了工程化与动效实践。',
    },
  ] satisfies TimelineItem[],
  friends: [
    {
      name: 'ThriveX',
      url: 'https://github.com/LiuYuYang01/ThriveX-Blog',
      description: '年轻、高颜值、全开源的现代化博客系统。',
      avatarText: 'TX',
      accent: 'from-indigo-500 to-violet-500',
    },
    {
      name: 'Shiro',
      url: 'https://github.com/Innei/Shiro',
      description: '如纸一般纯净、似雪一般清新的极简个人空间。',
      avatarText: 'SH',
      accent: 'from-sky-500 to-cyan-500',
    },
    {
      name: 'Notion Developers',
      url: 'https://developers.notion.com',
      description: '官方 Notion API 文档与数据模型参考。',
      avatarText: 'NT',
      accent: 'from-zinc-700 to-zinc-900',
    },
    {
      name: 'Vercel',
      url: 'https://vercel.com',
      description: '零运维的现代化前端与 Serverless 部署平台。',
      avatarText: 'VC',
      accent: 'from-emerald-500 to-teal-500',
    },
  ] satisfies FriendLink[],
  giscus: {
    repo: process.env.NEXT_PUBLIC_GISCUS_REPO || '',
    repoId: process.env.NEXT_PUBLIC_GISCUS_REPO_ID || '',
    category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || 'General',
    categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '',
  },
};
