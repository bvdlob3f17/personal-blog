import type {
  DataSourceMode,
  MomentItem,
  PostDetail,
  PostSummary,
  ProjectItem,
  SearchItem,
} from '@/types/content';
import { getNotionClient, queryNotionDatabase } from '@/lib/notion/client';
import {
  isPagePublished,
  mapPageToMoment,
  mapPageToPostSummary,
  mapPageToProject,
} from '@/lib/notion/mappers';
import { fetchPageBlocks } from '@/lib/notion/blocks';
import {
  MOCK_MOMENTS,
  MOCK_POST_SUMMARIES,
  MOCK_PROJECTS,
  getMockPostDetail,
} from '@/lib/mock/data';
import { calculateReadingTime } from '@/lib/utils';

export function getDataSourceMode(): DataSourceMode {
  const hasToken = Boolean(process.env.NOTION_TOKEN?.trim());
  const hasPostsDb = Boolean(process.env.NOTION_POSTS_DB_ID?.trim());
  return hasToken && hasPostsDb ? 'notion' : 'mock';
}

function sortPosts(posts: PostSummary[]): PostSummary[] {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}

export async function getPosts(): Promise<{ posts: PostSummary[]; mode: DataSourceMode }> {
  const mode = getDataSourceMode();
  if (mode === 'mock') {
    return { posts: sortPosts(MOCK_POST_SUMMARIES), mode };
  }

  const client = getNotionClient();
  const dbId = process.env.NOTION_POSTS_DB_ID?.trim();
  if (!client || !dbId) {
    return { posts: sortPosts(MOCK_POST_SUMMARIES), mode: 'mock' };
  }

  try {
    const pages = await queryNotionDatabase(client, dbId, { pageSize: 100 });
    const posts = pages
      .filter((page) => isPagePublished(page))
      .map((page) => mapPageToPostSummary(page));
    return { posts: sortPosts(posts), mode: 'notion' };
  } catch (err) {
    console.error('[repository.getPosts] Notion query failed:', err);
    return { posts: [], mode: 'notion' };
  }
}

export async function getPostBySlug(slug: string): Promise<{
  post: PostDetail | null;
  prev: PostSummary | null;
  next: PostSummary | null;
  mode: DataSourceMode;
}> {
  const { posts, mode } = await getPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { post: null, prev: null, next: null, mode };
  }

  const summary = posts[idx];
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx < posts.length - 1 ? posts[idx + 1] : null;

  if (mode === 'mock') {
    const detail = await getMockPostDetail(slug);
    return { post: detail, prev, next, mode };
  }

  const client = getNotionClient();
  if (!client) {
    return { post: null, prev, next, mode };
  }

  try {
    const { blocks, toc, plainText } = await fetchPageBlocks(client, summary.id);
    return {
      post: {
        ...summary,
        readingTime: Math.max(1, calculateReadingTime(`${summary.title} ${summary.summary} ${plainText}`)),
        blocks,
        toc,
      },
      prev,
      next,
      mode,
    };
  } catch (err) {
    console.error('[repository.getPostBySlug] Failed to fetch blocks:', err);
    return {
      post: {
        ...summary,
        blocks: [],
        toc: [],
      },
      prev,
      next,
      mode,
    };
  }
}

export async function getMoments(): Promise<{ moments: MomentItem[]; mode: DataSourceMode }> {
  const mode = getDataSourceMode();
  if (mode === 'mock') {
    return {
      moments: [...MOCK_MOMENTS].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      ),
      mode,
    };
  }

  const client = getNotionClient();
  const dbId = process.env.NOTION_MOMENTS_DB_ID?.trim();
  if (!client || !dbId) {
    return { moments: [], mode: 'notion' };
  }

  try {
    const pages = await queryNotionDatabase(client, dbId, { pageSize: 100 });
    const moments = pages
      .filter((page) => isPagePublished(page))
      .map((page) => mapPageToMoment(page))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return { moments, mode: 'notion' };
  } catch (err) {
    console.error('[repository.getMoments] Notion query failed:', err);
    return { moments: [], mode: 'notion' };
  }
}

export async function getProjects(): Promise<{ projects: ProjectItem[]; mode: DataSourceMode }> {
  const mode = getDataSourceMode();
  if (mode === 'mock') {
    return {
      projects: [...MOCK_PROJECTS].sort((a, b) => a.order - b.order),
      mode,
    };
  }

  const client = getNotionClient();
  const dbId = process.env.NOTION_PROJECTS_DB_ID?.trim();
  if (!client || !dbId) {
    return { projects: [], mode: 'notion' };
  }

  try {
    const pages = await queryNotionDatabase(client, dbId, { pageSize: 100 });
    const projects = pages
      .filter((page) => isPagePublished(page))
      .map((page) => mapPageToProject(page))
      .sort((a, b) => a.order - b.order);
    return { projects, mode: 'notion' };
  } catch (err) {
    console.error('[repository.getProjects] Notion query failed:', err);
    return { projects: [], mode: 'notion' };
  }
}

export async function getSearchIndex(): Promise<SearchItem[]> {
  const [{ posts }, { moments }, { projects }] = await Promise.all([
    getPosts(),
    getMoments(),
    getProjects(),
  ]);

  const items: SearchItem[] = [
    ...posts.map((p) => ({
      id: `post-${p.id}`,
      type: 'post' as const,
      title: p.title,
      subtitle: p.summary || p.category,
      href: `/blog/${p.slug}`,
      tags: [p.category, ...p.tags],
      date: p.publishedAt,
    })),
    ...projects.map((pr) => ({
      id: `project-${pr.id}`,
      type: 'project' as const,
      title: pr.name,
      subtitle: pr.description,
      href: '/projects',
      tags: [pr.stage, ...pr.techStack],
    })),
    ...moments.map((m) => ({
      id: `moment-${m.id}`,
      type: 'moment' as const,
      title: m.title || m.content.slice(0, 32),
      subtitle: m.content.slice(0, 90),
      href: '/moments',
      tags: m.tags,
      date: m.publishedAt,
    })),
  ];

  return items;
}
