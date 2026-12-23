import type { Client } from '@notionhq/client';
import type { NotionBlockNode, NotionBlockType, RichTextSegment, TocItem } from '@/types/content';
import { highlightCode } from '@/lib/shiki';
import { renderMath } from '@/lib/katex';
import { slugifyHeading } from '@/lib/utils';
import {
  buildNotionImageUrl,
  extractImageUrl,
  mapRichTextSegments,
  richTextArrayToPlainText,
} from './mappers';

function enrichInlineMath(segments: RichTextSegment[]): RichTextSegment[] {
  return segments.map((seg) => {
    if (seg.type === 'equation' && seg.expression) {
      return {
        ...seg,
        mathHtml: renderMath(seg.expression, false),
      };
    }
    return seg;
  });
}

async function listBlockChildrenAll(
  client: Client,
  blockId: string
): Promise<Array<Record<string, unknown>>> {
  const results: Array<Record<string, unknown>> = [];
  let cursor: string | undefined;

  for (let i = 0; i < 10; i += 1) {
    const res = await client.blocks.children.list({
      block_id: blockId,
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    for (const item of res.results) {
      if (item && typeof item === 'object') {
        results.push(item as unknown as Record<string, unknown>);
      }
    }
    if (!res.has_more || !res.next_cursor) break;
    cursor = res.next_cursor;
  }

  return results;
}

export async function fetchPageBlocks(
  client: Client,
  pageId: string,
  maxDepth = 3
): Promise<{ blocks: NotionBlockNode[]; toc: TocItem[]; plainText: string }> {
  const toc: TocItem[] = [];
  const headingSlugCounts = new Map<string, number>();
  const textParts: string[] = [];

  const getUniqueHeadingId = (text: string): string => {
    const base = slugifyHeading(text);
    const count = headingSlugCounts.get(base) || 0;
    headingSlugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  async function processBlocks(
    blockId: string,
    depth: number
  ): Promise<NotionBlockNode[]> {
    const rawBlocks = await listBlockChildrenAll(client, blockId);
    const nodes: NotionBlockNode[] = [];

    for (const raw of rawBlocks) {
      const id = String(raw.id || '');
      const type = String(raw.type || 'unsupported');
      const payload = (raw[type] && typeof raw[type] === 'object'
        ? raw[type]
        : {}) as Record<string, unknown>;
      const hasChildren = Boolean(raw.has_children);

      const node: NotionBlockNode = {
        id,
        type: 'unsupported',
      };

      const supportedTextTypes: NotionBlockType[] = [
        'paragraph',
        'heading_1',
        'heading_2',
        'heading_3',
        'bulleted_list_item',
        'numbered_list_item',
        'to_do',
        'toggle',
        'quote',
        'callout',
      ];

      if (supportedTextTypes.includes(type as NotionBlockType)) {
        node.type = type as NotionBlockType;
        const segments = enrichInlineMath(mapRichTextSegments(payload.rich_text));
        node.richText = segments;
        const text = richTextArrayToPlainText(payload.rich_text);
        if (text) textParts.push(text);

        if (type === 'heading_1' || type === 'heading_2' || type === 'heading_3') {
          const level = type === 'heading_1' ? 1 : type === 'heading_2' ? 2 : 3;
          const headingId = getUniqueHeadingId(text || 'section');
          node.headingId = headingId;
          if (text.trim()) {
            toc.push({ id: headingId, text: text.trim(), level });
          }
        } else if (type === 'to_do') {
          node.checked = Boolean(payload.checked);
        } else if (type === 'callout') {
          node.color = typeof payload.color === 'string' ? payload.color : undefined;
          const icon = payload.icon as Record<string, unknown> | undefined;
          if (icon?.type === 'emoji' && typeof icon.emoji === 'string') {
            node.icon = icon.emoji;
          }
        }
      } else if (type === 'code') {
        node.type = 'code';
        const codeText = richTextArrayToPlainText(payload.rich_text);
        const language = typeof payload.language === 'string' ? payload.language : 'text';
        node.code = codeText;
        node.language = language;
        node.highlightedHtml = await highlightCode(codeText, language);
        node.caption = enrichInlineMath(mapRichTextSegments(payload.caption));
        if (codeText) textParts.push(codeText);
      } else if (type === 'equation') {
        node.type = 'equation';
        const expression = typeof payload.expression === 'string' ? payload.expression : '';
        node.expression = expression;
        node.mathHtml = renderMath(expression, true);
      } else if (type === 'image') {
        node.type = 'image';
        node.imageUrl =
          extractImageUrl(payload, { type: 'block', id }) ||
          buildNotionImageUrl({ type: 'block', id });
        node.caption = enrichInlineMath(mapRichTextSegments(payload.caption));
      } else if (type === 'divider') {
        node.type = 'divider';
      } else if (type === 'bookmark') {
        node.type = 'bookmark';
        node.url = typeof payload.url === 'string' ? payload.url : undefined;
        node.caption = enrichInlineMath(mapRichTextSegments(payload.caption));
      } else if (type === 'table') {
        node.type = 'table';
        node.hasColumnHeader = Boolean(payload.has_column_header);
        node.hasRowHeader = Boolean(payload.has_row_header);
      } else if (type === 'table_row') {
        node.type = 'table_row';
        const cells = Array.isArray(payload.cells) ? payload.cells : [];
        node.cells = cells.map((cell) => enrichInlineMath(mapRichTextSegments(cell)));
      }

      if (hasChildren && depth < maxDepth && type !== 'unsupported') {
        node.children = await processBlocks(id, depth + 1);
      }

      nodes.push(node);
    }

    return nodes;
  }

  const blocks = await processBlocks(pageId, 0);
  return { blocks, toc, plainText: textParts.join('\n') };
}
