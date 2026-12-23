'use client';

import { useEffect, useState } from 'react';
import { List } from 'lucide-react';
import type { TocItem } from '@/types/content';
import { cn } from '@/lib/utils';

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id || '');

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside className="hidden xl:block">
      <div className="bento-surface sticky top-24 rounded-3xl p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <List className="h-3.5 w-3.5" />
          <span>目录</span>
        </div>
        <nav className="space-y-1">
          {items.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  'block rounded-xl py-1.5 text-[13px] leading-snug transition',
                  item.level === 1 && 'px-2.5 font-medium',
                  item.level === 2 && 'px-2.5',
                  item.level === 3 && 'pl-5 pr-2.5 text-xs',
                  active
                    ? 'bg-indigo-500/10 font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300'
                    : 'text-zinc-500 hover:bg-zinc-900/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100'
                )}
              >
                {item.text}
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
