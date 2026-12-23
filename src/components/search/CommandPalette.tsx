'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, FileText, FolderKanban, Sparkles, CornerDownLeft, X } from 'lucide-react';
import type { SearchItem } from '@/types/content';
import { cn } from '@/lib/utils';

const TYPE_META: Record<
  SearchItem['type'],
  { label: string; icon: typeof FileText; color: string }
> = {
  post: {
    label: '文章',
    icon: FileText,
    color: 'text-indigo-600 bg-indigo-500/10 dark:text-indigo-300 dark:bg-indigo-400/15',
  },
  project: {
    label: '作品',
    icon: FolderKanban,
    color: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-300 dark:bg-cyan-400/15',
  },
  moment: {
    label: '瞬间',
    icon: Sparkles,
    color: 'text-violet-600 bg-violet-500/10 dark:text-violet-300 dark:bg-violet-400/15',
  },
};

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      void (async () => {
        setLoading(true);
        try {
          const res = await fetch('/api/search');
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = (await res.json()) as { items?: SearchItem[] };
          setItems(Array.isArray(data.items) ? data.items : []);
        } catch {
          fetchedRef.current = false;
          setItems([]);
        } finally {
          setLoading(false);
        }
      })();
    }
    return () => clearTimeout(timer);
  }, [open]);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter((item) => {
      const haystack = `${item.title} ${item.subtitle} ${item.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[safeActiveIndex]) {
      e.preventDefault();
      navigateTo(filtered[safeActiveIndex].href);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/45 px-4 pt-[14vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/12 dark:bg-zinc-900/95"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-zinc-200/80 px-5 py-4 dark:border-white/10">
              <Search className="h-4.5 w-4.5 shrink-0 text-zinc-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="搜索文章、作品集或日常瞬间..."
                className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="关闭搜索"
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2.5">
              {loading && (
                <div className="py-10 text-center text-sm text-zinc-400">正在加载索引...</div>
              )}

              {!loading && filtered.length === 0 && (
                <div className="py-10 text-center text-sm text-zinc-400">
                  没有找到与 “{query}” 相关的内容
                </div>
              )}

              {!loading &&
                filtered.map((item, idx) => {
                  const meta = TYPE_META[item.type];
                  const Icon = meta.icon;
                  const active = idx === safeActiveIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition',
                        active
                          ? 'bg-indigo-500/10 text-zinc-950 dark:bg-indigo-400/15 dark:text-white'
                          : 'text-zinc-700 hover:bg-zinc-100/70 dark:text-zinc-300 dark:hover:bg-white/5'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                          meta.color
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">{item.title}</span>
                          <span className="shrink-0 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                            {meta.label}
                          </span>
                        </div>
                        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {item.subtitle}
                        </p>
                      </div>
                      {active && (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
                      )}
                    </button>
                  );
                })}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-zinc-200/80 px-5 py-2.5 text-[11px] text-zinc-400 dark:border-white/10">
              <div className="flex items-center gap-3">
                <span>↑↓ 选择</span>
                <span>Enter 跳转</span>
                <span>Esc 关闭</span>
              </div>
              <span>{filtered.length} 条结果</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
