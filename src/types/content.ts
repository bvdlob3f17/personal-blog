export type DataSourceMode = 'notion' | 'mock';

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  cover?: string;
  pinned: boolean;
  publishedAt: string;
  readingTime: number;
}

export interface TocItem {
  id: string;
  text: string;
  level: 1 | 2 | 3;
}

export interface RichTextAnnotations {
  bold: boolean;
  italic: boolean;
  strikethrough: boolean;
  underline: boolean;
  code: boolean;
  color: string;
}

export interface RichTextSegment {
  plainText: string;
  href?: string | null;
  annotations: RichTextAnnotations;
  type: 'text' | 'equation';
  expression?: string;
  mathHtml?: string;
}

export type NotionBlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bulleted_list_item'
  | 'numbered_list_item'
  | 'to_do'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'code'
  | 'equation'
  | 'image'
  | 'divider'
  | 'bookmark'
  | 'table'
  | 'table_row'
  | 'unsupported';

export interface NotionBlockNode {
  id: string;
  type: NotionBlockType;
  richText?: RichTextSegment[];
  caption?: RichTextSegment[];
  language?: string;
  code?: string;
  highlightedHtml?: string;
  expression?: string;
  mathHtml?: string;
  imageUrl?: string;
  url?: string;
  checked?: boolean;
  icon?: string;
  color?: string;
  headingId?: string;
  hasColumnHeader?: boolean;
  hasRowHeader?: boolean;
  cells?: RichTextSegment[][];
  children?: NotionBlockNode[];
}

export interface PostDetail extends PostSummary {
  blocks: NotionBlockNode[];
  toc: TocItem[];
}

export interface MomentItem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  images: string[];
  publishedAt: string;
}

export type ProjectStage = 'Live' | 'Open Source' | 'WIP';

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  stage: ProjectStage;
  techStack: string[];
  cover?: string;
  demoUrl?: string;
  repoUrl?: string;
  featured: boolean;
  order: number;
}

export interface SearchItem {
  id: string;
  type: 'post' | 'moment' | 'project';
  title: string;
  subtitle: string;
  href: string;
  tags: string[];
  date?: string;
}
