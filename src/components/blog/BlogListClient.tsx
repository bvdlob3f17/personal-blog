'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Pin, Search, ArrowUpRight } from 'lucide-react';
import type { PostSummary } from '@/types/content';
import { cn, formatDate } from '@/lib/utils';
import { BentoCard } from '@/components/motion/BentoCard';

export function BlogListClient({ posts }: { posts: PostSummary[] }) {
  const [category, setCategory] = useState<string>('全部');
  const [tag, setTag] = useState<string>('全部');
  const [keyword, setKeyword] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['全部', ...Array.from(set)];
  }, [posts]);

  const tags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['全部', ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== '全部' && p.category !== category) return false;
      if (tag !== '全部' && !p.tags.includes(tag)) return false;
      if (q) {
        const hay = `${p.title} ${p.summary} ${p.category} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, category, tag, keyword]);

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <BentoCard className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-xl px-3.5 py-1.5 text-sm font-medium transition',
                  category === cat
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="筛选文章..."
              className="w-full rounded-xl border border-zinc-200/80 bg-white/70 py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:focus:border-indigo-400/60"
            />
          </div>
        </div>

        {tags.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-200/70 pt-3 dark:border-white/10">
            <span className="mr-1 text-xs text-zinc-400">标签:</span>
            {tags.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTag(item)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition',
                  tag === item
                    ? 'bg-indigo-500/15 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-300'
                    : 'bg-zinc-100/80 text-zinc-500 hover:text-zinc-900 dark:bg-white/5 dark:text-zinc-400 dark:hover:text-zinc-200'
                )}
              >
                {item === '全部' ? item : `#${item}`}
              </button>
            ))}
          </div>
        )}
      </BentoCard>

      {/* Post list */}
      {filtered.length === 0 ? (
        <BentoCard className="p-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            没有匹配当前筛选条件的文章。
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('全部');
              setTag('全部');
              setKeyword('');
            }}
            className="mt-4 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white dark:bg-white dark:text-zinc-950"
          >
            重置筛选
          </button>
        </BentoCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
              <BentoCard interactive className="flex h-full flex-col">
                {post.cover && (
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-zinc-200/70 bg-zinc-100 dark:border-white/10 dark:bg-zinc-800/50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.cover}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {post.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-medium text-amber-700 dark:text-amber-300">
                        <Pin className="h-3 w-3" />
                        置顶
                      </span>
                    )}
                    <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {post.readingTime} 分钟
                    </span>
                  </div>

                  <h2 className="mt-3 flex items-start justify-between gap-2 text-lg font-bold leading-snug tracking-tight text-zinc-950 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                    <span>{post.title}</span>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500 dark:text-zinc-600" />
                  </h2>

                  {post.summary && (
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {post.summary}
                    </p>
                  )}

                  {post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="rounded-lg bg-zinc-100/90 px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-white/5 dark:text-zinc-400"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </BentoCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
