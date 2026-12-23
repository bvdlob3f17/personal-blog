'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import type { MomentItem } from '@/types/content';
import { siteConfig } from '@/config/site';
import { cn, formatDate } from '@/lib/utils';
import { BentoCard } from '@/components/motion/BentoCard';

export function MomentsClient({ moments }: { moments: MomentItem[] }) {
  const [activeTag, setActiveTag] = useState('全部');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxUrl(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxUrl]);

  const tags = useMemo(() => {
    const set = new Set<string>();
    moments.forEach((m) => m.tags.forEach((t) => set.add(t)));
    return ['全部', ...Array.from(set)];
  }, [moments]);

  const filtered = useMemo(() => {
    if (activeTag === '全部') return moments;
    return moments.filter((m) => m.tags.includes(activeTag));
  }, [moments, activeTag]);

  return (
    <div className="space-y-6">
      {tags.length > 1 && (
        <BentoCard className="p-3.5">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTag(t)}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 text-sm font-medium transition',
                  activeTag === t
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100'
                )}
              >
                {t === '全部' ? t : `#${t}`}
              </button>
            ))}
          </div>
        </BentoCard>
      )}

      {filtered.length === 0 ? (
        <BentoCard className="p-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
          暂无日常瞬间记录，可以在 Notion 的 Moments 数据库中添加。
        </BentoCard>
      ) : (
        <div className="relative space-y-5 before:absolute before:bottom-4 before:left-5 before:top-4 before:hidden before:w-px before:bg-gradient-to-b before:from-indigo-400/50 before:via-zinc-200 before:to-transparent dark:before:via-white/10 sm:before:block">
          {filtered.map((moment) => (
            <div key={moment.id} className="relative sm:pl-14">
              {/* Timeline dot */}
              <span className="absolute left-3.5 top-7 hidden h-3 w-3 rounded-full border-2 border-white bg-indigo-500 shadow-sm dark:border-zinc-950 sm:block" />

              <BentoCard className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.avatar}
                      alt={siteConfig.author}
                      className="h-9 w-9 rounded-xl object-cover ring-1 ring-zinc-200/80 dark:ring-white/15"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {siteConfig.author}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-zinc-400">
                        <Calendar className="h-3 w-3" />
                        {formatDate(moment.publishedAt)}
                      </p>
                    </div>
                  </div>

                  {moment.tags.length > 0 && (
                    <div className="hidden flex-wrap justify-end gap-1.5 sm:flex">
                      {moment.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-lg bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-600 dark:bg-violet-400/15 dark:text-violet-300"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {moment.title && (
                  <h2 className="mt-4 text-base font-semibold text-zinc-950 dark:text-white">
                    {moment.title}
                  </h2>
                )}
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {moment.content}
                </p>

                {moment.images.length > 0 && (
                  <div
                    className={cn(
                      'mt-4 grid gap-2.5',
                      moment.images.length === 1 && 'grid-cols-1 max-w-lg',
                      moment.images.length === 2 && 'grid-cols-2',
                      moment.images.length >= 3 && 'grid-cols-2 sm:grid-cols-3'
                    )}
                  >
                    {moment.images.map((url, idx) => (
                      <button
                        key={`${moment.id}-img-${idx}`}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100/60 dark:border-white/10 dark:bg-white/5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={moment.title || '瞬间配图'}
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {moment.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 sm:hidden">
                    {moment.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-lg bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-600 dark:bg-violet-400/15 dark:text-violet-300"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </BentoCard>
            </div>
          ))}
        </div>
      )}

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
    </div>
  );
}
