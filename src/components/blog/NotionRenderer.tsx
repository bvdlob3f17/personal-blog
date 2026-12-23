'use client';

import { Fragment, useEffect, useState } from 'react';
import { ExternalLink, X, CheckSquare, Square, ChevronRight } from 'lucide-react';
import type { NotionBlockNode, RichTextSegment } from '@/types/content';
import { cn } from '@/lib/utils';
import { CodeBlockClient } from './CodeBlockClient';

function RichText({ segments }: { segments?: RichTextSegment[] }) {
  if (!segments || segments.length === 0) return null;
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === 'equation' && seg.mathHtml) {
          return (
            <span
              key={idx}
              className="mx-0.5 inline-block align-middle"
              dangerouslySetInnerHTML={{ __html: seg.mathHtml }}
            />
          );
        }

        const { bold, italic, strikethrough, underline, code } = seg.annotations;
        let content: React.ReactNode = seg.plainText;

        if (code) {
          content = (
            <code className="rounded-md border border-zinc-200/80 bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.875em] text-indigo-600 dark:border-white/10 dark:bg-white/10 dark:text-indigo-300">
              {content}
            </code>
          );
        }
        if (bold) content = <strong className="font-semibold text-zinc-950 dark:text-white">{content}</strong>;
        if (italic) content = <em className="italic">{content}</em>;
        if (strikethrough) content = <del className="line-through opacity-70">{content}</del>;
        if (underline) content = <span className="underline underline-offset-4">{content}</span>;

        if (seg.href) {
          return (
            <a
              key={idx}
              href={seg.href}
              target={seg.href.startsWith('http') ? '_blank' : undefined}
              rel={seg.href.startsWith('http') ? 'noreferrer' : undefined}
              className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-4 transition hover:text-indigo-500 dark:text-indigo-300 dark:decoration-indigo-500/50"
            >
              {content}
            </a>
          );
        }

        return <Fragment key={idx}>{content}</Fragment>;
      })}
    </>
  );
}

type RenderGroup =
  | { kind: 'single'; block: NotionBlockNode }
  | { kind: 'bulleted'; blocks: NotionBlockNode[] }
  | { kind: 'numbered'; blocks: NotionBlockNode[] };

function groupBlocks(blocks: NotionBlockNode[]): RenderGroup[] {
  const groups: RenderGroup[] = [];
  for (const block of blocks) {
    if (block.type === 'bulleted_list_item') {
      const last = groups[groups.length - 1];
      if (last && last.kind === 'bulleted') {
        last.blocks.push(block);
      } else {
        groups.push({ kind: 'bulleted', blocks: [block] });
      }
    } else if (block.type === 'numbered_list_item') {
      const last = groups[groups.length - 1];
      if (last && last.kind === 'numbered') {
        last.blocks.push(block);
      } else {
        groups.push({ kind: 'numbered', blocks: [block] });
      }
    } else {
      groups.push({ kind: 'single', block });
    }
  }
  return groups;
}

export function NotionRenderer({ blocks }: { blocks: NotionBlockNode[] }) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  const renderSingle = (block: NotionBlockNode): React.ReactNode => {
    switch (block.type) {
      case 'paragraph':
        if (!block.richText || block.richText.length === 0) {
          return <div key={block.id} className="h-3" />;
        }
        return (
          <p
            key={block.id}
            className="my-4 text-[16px] leading-[1.85] text-zinc-700 dark:text-zinc-300"
          >
            <RichText segments={block.richText} />
          </p>
        );

      case 'heading_1':
        return (
          <h1
            key={block.id}
            id={block.headingId}
            className="mt-10 mb-4 scroll-mt-24 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            <RichText segments={block.richText} />
          </h1>
        );

      case 'heading_2':
        return (
          <h2
            key={block.id}
            id={block.headingId}
            className="mt-10 mb-3 scroll-mt-24 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-cyan-500" />
            <span>
              <RichText segments={block.richText} />
            </span>
          </h2>
        );

      case 'heading_3':
        return (
          <h3
            key={block.id}
            id={block.headingId}
            className="mt-8 mb-2.5 scroll-mt-24 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            <RichText segments={block.richText} />
          </h3>
        );

      case 'quote':
        return (
          <blockquote
            key={block.id}
            className="my-6 rounded-r-2xl border-l-4 border-indigo-400 bg-indigo-50/50 py-3.5 pl-5 pr-5 text-[15px] leading-relaxed text-zinc-700 italic dark:border-indigo-400/70 dark:bg-indigo-500/10 dark:text-zinc-300"
          >
            <RichText segments={block.richText} />
          </blockquote>
        );

      case 'callout':
        return (
          <div
            key={block.id}
            className="my-6 flex gap-3.5 rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-4 text-[15px] leading-relaxed text-zinc-800 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-zinc-200"
          >
            <span className="mt-0.5 text-lg leading-none" aria-hidden="true">
              {block.icon || '💡'}
            </span>
            <div className="min-w-0 flex-1">
              <RichText segments={block.richText} />
              {block.children && block.children.length > 0 && (
                <div className="mt-2">{renderNodes(block.children)}</div>
              )}
            </div>
          </div>
        );

      case 'to_do':
        return (
          <div
            key={block.id}
            className="my-2 flex items-start gap-2.5 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300"
          >
            {block.checked ? (
              <CheckSquare className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <Square className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />
            )}
            <span className={cn(block.checked && 'line-through opacity-65')}>
              <RichText segments={block.richText} />
            </span>
          </div>
        );

      case 'toggle':
        return (
          <details
            key={block.id}
            className="group my-4 rounded-2xl border border-zinc-200/80 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-zinc-900 dark:text-zinc-100">
              <ChevronRight className="h-4 w-4 text-zinc-400 transition-transform group-open:rotate-90" />
              <RichText segments={block.richText} />
            </summary>
            {block.children && block.children.length > 0 && (
              <div className="mt-2 pl-6">{renderNodes(block.children)}</div>
            )}
          </details>
        );

      case 'code':
        return (
          <div key={block.id}>
            <CodeBlockClient
              language={block.language}
              code={block.code || ''}
              highlightedHtml={block.highlightedHtml}
            />
            {block.caption && block.caption.length > 0 && (
              <p className="-mt-4 mb-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                <RichText segments={block.caption} />
              </p>
            )}
          </div>
        );

      case 'equation':
        return (
          <div
            key={block.id}
            className="my-6 overflow-x-auto rounded-2xl border border-zinc-200/70 bg-white/60 px-6 py-4 text-center dark:border-white/10 dark:bg-white/[0.03]"
            dangerouslySetInnerHTML={{ __html: block.mathHtml || block.expression || '' }}
          />
        );

      case 'image':
        if (!block.imageUrl) return null;
        return (
          <figure key={block.id} className="my-8">
            <button
              type="button"
              onClick={() => setLightboxUrl(block.imageUrl || null)}
              className="block w-full overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100/60 transition hover:border-indigo-300 dark:border-white/10 dark:bg-white/5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={block.imageUrl}
                alt={block.caption?.map((c) => c.plainText).join('') || '文章配图'}
                className="mx-auto max-h-[540px] w-full object-cover"
                loading="lazy"
              />
            </button>
            {block.caption && block.caption.length > 0 && (
              <figcaption className="mt-2.5 text-center text-xs text-zinc-500 dark:text-zinc-400">
                <RichText segments={block.caption} />
              </figcaption>
            )}
          </figure>
        );

      case 'divider':
        return (
          <hr
            key={block.id}
            className="my-8 border-t border-zinc-200/80 dark:border-white/10"
          />
        );

      case 'bookmark':
        if (!block.url) return null;
        return (
          <a
            key={block.id}
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="my-6 flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white/70 px-5 py-4 text-sm transition hover:border-indigo-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-indigo-400/40"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                {block.caption?.map((c) => c.plainText).join('') || block.url}
              </p>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{block.url}</p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400" />
          </a>
        );

      case 'table': {
        const rows = (block.children || []).filter((c) => c.type === 'table_row');
        if (rows.length === 0) return null;
        return (
          <div
            key={block.id}
            className="my-6 overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-white/10"
          >
            <table className="w-full border-collapse text-left text-sm">
              <tbody>
                {rows.map((row, rIdx) => {
                  const isHeader = block.hasColumnHeader && rIdx === 0;
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        'border-b border-zinc-200/70 last:border-b-0 dark:border-white/10',
                        isHeader && 'bg-zinc-100/80 font-semibold dark:bg-white/[0.06]'
                      )}
                    >
                      {(row.cells || []).map((cell, cIdx) => {
                        const CellTag = isHeader ? 'th' : 'td';
                        return (
                          <CellTag
                            key={cIdx}
                            className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300"
                          >
                            <RichText segments={cell} />
                          </CellTag>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const renderNodes = (list: NotionBlockNode[]) => {
    const groups = groupBlocks(list);
    return groups.map((group, idx) => {
      if (group.kind === 'bulleted') {
        return (
          <ul
            key={`ul-${idx}`}
            className="my-4 list-disc space-y-2 pl-6 text-[16px] leading-[1.8] text-zinc-700 marker:text-indigo-400 dark:text-zinc-300"
          >
            {group.blocks.map((item) => (
              <li key={item.id}>
                <RichText segments={item.richText} />
                {item.children && item.children.length > 0 && renderNodes(item.children)}
              </li>
            ))}
          </ul>
        );
      }
      if (group.kind === 'numbered') {
        return (
          <ol
            key={`ol-${idx}`}
            className="my-4 list-decimal space-y-2 pl-6 text-[16px] leading-[1.8] text-zinc-700 marker:font-medium marker:text-indigo-500 dark:text-zinc-300"
          >
            {group.blocks.map((item) => (
              <li key={item.id}>
                <RichText segments={item.richText} />
                {item.children && item.children.length > 0 && renderNodes(item.children)}
              </li>
            ))}
          </ol>
        );
      }
      return renderSingle(group.block);
    });
  };

  return (
    <>
      <article className="min-w-0">{renderNodes(blocks)}</article>

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="关闭大图"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="预览大图"
            className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
