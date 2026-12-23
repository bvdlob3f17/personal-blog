'use client';

import { useState } from 'react';
import { Info, X } from 'lucide-react';
import type { DataSourceMode } from '@/types/content';

export function DemoBanner({ mode }: { mode: DataSourceMode }) {
  const [dismissed, setDismissed] = useState(false);
  if (mode !== 'mock' || dismissed) return null;

  return (
    <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/80 px-4 py-2.5 text-xs text-indigo-800 backdrop-blur-md dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-200 sm:text-sm">
        <div className="flex items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-300" />
          <p className="leading-snug">
            当前正在浏览<strong>内置示例数据</strong>。配置{' '}
            <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">
              NOTION_TOKEN
            </code>{' '}
            与{' '}
            <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">
              NOTION_POSTS_DB_ID
            </code>{' '}
            后将自动切换为你的真实 Notion 内容（详见 README.md）。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="关闭提示"
          className="rounded-lg p-1 text-indigo-600 transition hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
