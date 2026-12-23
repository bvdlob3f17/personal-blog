'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';
import { MessageSquare } from 'lucide-react';
import { siteConfig } from '@/config/site';

export function GiscusComments({ term }: { term: string }) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const { repo, repoId, category, categoryId } = siteConfig.giscus;
  const configured = Boolean(repo && repoId && categoryId);

  useEffect(() => {
    if (!configured || !containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', term);
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', resolvedTheme === 'dark' ? 'dark_dimmed' : 'light');
    script.setAttribute('data-lang', 'zh-CN');

    container.appendChild(script);
  }, [configured, repo, repoId, category, categoryId, term, resolvedTheme]);

  if (!configured) {
    return null;
  }

  return (
    <section className="bento-surface mt-12 rounded-3xl p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <MessageSquare className="h-4 w-4 text-indigo-500" />
        <span>评论互动</span>
      </div>
      <div ref={containerRef} />
    </section>
  );
}
