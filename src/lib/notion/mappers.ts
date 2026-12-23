import type {
  MomentItem,
  PostSummary,
  ProjectItem,
  ProjectStage,
  RichTextSegment,
} from '@/types/content';
import { calculateReadingTime, compactNotionId } from '@/lib/utils';

export type NotionImageRef =
  | { type: 'block'; id: string }
  | { type: 'cover'; id: string }
  | { type: 'prop'; id: string; prop: string; index?: number };

export function buildNotionImageUrl(ref: NotionImageRef): string {
  const params = new URLSearchParams({
    type: ref.type,
    id: ref.id,
  });
  if (ref.type === 'prop') {
    params.set('prop', ref.prop);
    if (typeof ref.index === 'number') {
      params.set('index', String(ref.index));
    }
  }
  return `/api/notion-image?${params.toString()}`;
}

export function extractRawImageUrl(fileObj: unknown): string | undefined {
  if (!fileObj || typeof fileObj !== 'object') return undefined;
  const f = fileObj as Record<string, unknown>;
  if (f.type === 'external' && f.external && typeof f.external === 'object') {
    const url = (f.external as Record<string, unknown>).url;
    return typeof url === 'string' && url.length > 0 ? url : undefined;
  }
  if (f.type === 'file' && f.file && typeof f.file === 'object') {
    const url = (f.file as Record<string, unknown>).url;
    return typeof url === 'string' && url.length > 0 ? url : undefined;
  }
  return undefined;
}

export function extractImageUrl(
  fileObj: unknown,
  fallbackProxy: NotionImageRef
): string | undefined {
  if (!fileObj || typeof fileObj !== 'object') return undefined;
  const f = fileObj as Record<string, unknown>;
  if (f.type === 'external' && f.external && typeof f.external === 'object') {
    const url = (f.external as Record<string, unknown>).url;
    if (typeof url === 'string' && url.length > 0) return url;
  }
  if (f.type === 'file' && f.file && typeof f.file === 'object') {
    const url = (f.file as Record<string, unknown>).url;
    if (typeof url === 'string' && url.length > 0) {
      return buildNotionImageUrl(fallbackProxy);
    }
  }
  return undefined;
}

function getProp(
  page: Record<string, unknown>,
  names: string[]
): Record<string, unknown> | undefined {
  const properties = page.properties as Record<string, Record<string, unknown>> | undefined;
  if (!properties) return undefined;
  for (const name of names) {
    if (properties[name]) return properties[name];
  }
  return undefined;
}

export function richTextArrayToPlainText(items: unknown): string {
  if (!Array.isArray(items)) return '';
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') return '';
      const plain = (item as Record<string, unknown>).plain_text;
      return typeof plain === 'string' ? plain : '';
    })
    .join('');
}

export function mapRichTextSegments(items: unknown): RichTextSegment[] {
  if (!Array.isArray(items)) return [];
  return items.map((raw) => {
    const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const annotationsRaw = (item.annotations && typeof item.annotations === 'object'
      ? item.annotations
      : {}) as Record<string, unknown>;
    const isEquation = item.type === 'equation';
    const eqObj = item.equation as { expression?: string } | undefined;
    return {
      plainText: typeof item.plain_text === 'string' ? item.plain_text : '',
      href: typeof item.href === 'string' ? item.href : null,
      annotations: {
        bold: Boolean(annotationsRaw.bold),
        italic: Boolean(annotationsRaw.italic),
        strikethrough: Boolean(annotationsRaw.strikethrough),
        underline: Boolean(annotationsRaw.underline),
        code: Boolean(annotationsRaw.code),
        color: typeof annotationsRaw.color === 'string' ? annotationsRaw.color : 'default',
      },
      type: isEquation ? 'equation' : 'text',
      ...(isEquation && eqObj?.expression ? { expression: eqObj.expression } : {}),
    };
  });
}

function readTitle(page: Record<string, unknown>, names: string[]): string {
  const prop = getProp(page, names);
  if (!prop) return '';
  return richTextArrayToPlainText(prop.title).trim();
}

function readRichText(page: Record<string, unknown>, names: string[]): string {
  const prop = getProp(page, names);
  if (!prop) return '';
  return richTextArrayToPlainText(prop.rich_text).trim();
}

function readSelect(page: Record<string, unknown>, names: string[]): string {
  const prop = getProp(page, names);
  if (!prop) return '';
  if (prop.select && typeof prop.select === 'object') {
    const name = (prop.select as Record<string, unknown>).name;
    if (typeof name === 'string') return name;
  }
  if (prop.status && typeof prop.status === 'object') {
    const name = (prop.status as Record<string, unknown>).name;
    if (typeof name === 'string') return name;
  }
  return '';
}

function readMultiSelect(page: Record<string, unknown>, names: string[]): string[] {
  const prop = getProp(page, names);
  if (!prop || !Array.isArray(prop.multi_select)) return [];
  return prop.multi_select
    .map((item) =>
      item && typeof item === 'object' ? String((item as Record<string, unknown>).name || '') : ''
    )
    .filter(Boolean);
}

function readCheckbox(page: Record<string, unknown>, names: string[]): boolean {
  const prop = getProp(page, names);
  return Boolean(prop?.checkbox);
}

function readNumber(page: Record<string, unknown>, names: string[], fallback = 0): number {
  const prop = getProp(page, names);
  return typeof prop?.number === 'number' ? prop.number : fallback;
}

function readUrl(page: Record<string, unknown>, names: string[]): string | undefined {
  const prop = getProp(page, names);
  if (!prop) return undefined;
  const val = prop.url;
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : undefined;
}

function readDate(page: Record<string, unknown>, names: string[]): string {
  const prop = getProp(page, names);
  if (prop?.date && typeof prop.date === 'object') {
    const start = (prop.date as Record<string, unknown>).start;
    if (typeof start === 'string' && start.length > 0) return start;
  }
  const created = page.created_time;
  return typeof created === 'string' ? created : new Date().toISOString();
}

function readPropKey(page: Record<string, unknown>, names: string[]): string | undefined {
  const properties = page.properties as Record<string, unknown> | undefined;
  if (!properties) return undefined;
  return names.find((name) => Boolean(properties[name]));
}

function readFirstImage(
  page: Record<string, unknown>,
  pageId: string,
  propNames: string[]
): string | undefined {
  const key = readPropKey(page, propNames);
  if (key) {
    const prop = getProp(page, [key]);
    if (prop && Array.isArray(prop.files) && prop.files.length > 0) {
      const fromProp = extractImageUrl(prop.files[0], {
        type: 'prop',
        id: pageId,
        prop: key,
        index: 0,
      });
      if (fromProp) return fromProp;
    }
  }
  return extractImageUrl(page.cover, { type: 'cover', id: pageId });
}

function readAllImages(
  page: Record<string, unknown>,
  pageId: string,
  propNames: string[]
): string[] {
  const key = readPropKey(page, propNames);
  if (!key) return [];
  const prop = getProp(page, [key]);
  if (!prop || !Array.isArray(prop.files)) return [];
  const urls: string[] = [];
  prop.files.forEach((fileObj, index) => {
    const url = extractImageUrl(fileObj, {
      type: 'prop',
      id: pageId,
      prop: key,
      index,
    });
    if (url) urls.push(url);
  });
  return urls;
}

export function isPagePublished(page: Record<string, unknown>): boolean {
  const status = readSelect(page, ['Status', '状态']);
  if (!status) return true;
  const normalized = status.trim().toLowerCase();
  return normalized === 'published' || normalized === '已发布' || normalized === 'live';
}

export function mapPageToPostSummary(page: Record<string, unknown>): PostSummary {
  const id = String(page.id || '');
  const title = readTitle(page, ['Title', 'Name', '标题']) || '未命名文章';
  const rawSlug = readRichText(page, ['Slug', 'slug', '别名']);
  const slug = rawSlug
    ? rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff-_]+/g, '-')
        .replace(/^-|-$/g, '') || compactNotionId(id)
    : compactNotionId(id);
  const summary = readRichText(page, ['Summary', 'Excerpt', 'Description', '摘要']);
  const category = readSelect(page, ['Category', '分类']) || '随笔';
  const tags = readMultiSelect(page, ['Tags', '标签']);
  const cover = readFirstImage(page, id, ['Cover', '封面']);
  const pinned = readCheckbox(page, ['Pinned', '置顶']);
  const publishedAt = readDate(page, ['PublishedAt', 'Date', '发布时间']);

  return {
    id,
    slug,
    title,
    summary,
    category,
    tags,
    ...(cover ? { cover } : {}),
    pinned,
    publishedAt,
    readingTime: calculateReadingTime(`${title} ${summary}`),
  };
}

export function mapPageToMoment(page: Record<string, unknown>): MomentItem {
  const id = String(page.id || '');
  const title = readTitle(page, ['Title', 'Name', '标题']);
  const content = readRichText(page, ['Content', 'Body', '内容']) || title;
  const tags = readMultiSelect(page, ['Tags', '标签']);
  const images = readAllImages(page, id, ['Images', 'Photos', '图片']);
  const publishedAt = readDate(page, ['PublishedAt', 'Date', '发布时间']);

  return {
    id,
    title,
    content,
    tags,
    images,
    publishedAt,
  };
}

function normalizeProjectStage(raw: string): ProjectStage {
  const val = raw.trim().toLowerCase();
  if (val.includes('open') || val.includes('开源')) return 'Open Source';
  if (val.includes('wip') || val.includes('开发') || val.includes('build')) return 'WIP';
  return 'Live';
}

export function mapPageToProject(page: Record<string, unknown>): ProjectItem {
  const id = String(page.id || '');
  const name = readTitle(page, ['Name', 'Title', '名称']) || '未命名项目';
  const description = readRichText(page, ['Description', 'Summary', '简介']);
  const stage = normalizeProjectStage(readSelect(page, ['Stage', '阶段', 'Type']));
  const techStack = readMultiSelect(page, ['TechStack', 'Stack', 'Tags', '技术栈']);
  const cover = readFirstImage(page, id, ['Cover', '封面']);
  const demoUrl = readUrl(page, ['DemoUrl', 'Demo', 'URL', '预览地址']);
  const repoUrl = readUrl(page, ['RepoUrl', 'GitHub', 'Repo', '仓库地址']);
  const featured = readCheckbox(page, ['Featured', '精选']);
  const order = readNumber(page, ['Order', '排序'], 999);

  return {
    id,
    name,
    description,
    stage,
    techStack,
    ...(cover ? { cover } : {}),
    ...(demoUrl ? { demoUrl } : {}),
    ...(repoUrl ? { repoUrl } : {}),
    featured,
    order,
  };
}
