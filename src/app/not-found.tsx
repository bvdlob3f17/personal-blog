import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { BentoCard } from '@/components/motion/BentoCard';

export default function NotFound() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center py-12">
      <BentoCard className="max-w-md p-10 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">页面没有找到</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          这个链接可能已经移动，或者对应的文章在 Notion 中仍处于草稿状态。
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/15 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            浏览文章
          </Link>
        </div>
      </BentoCard>
    </div>
  );
}
