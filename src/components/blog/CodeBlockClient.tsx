'use client';

import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockClientProps {
  language?: string;
  code: string;
  highlightedHtml?: string;
}

export function CodeBlockClient({ language = 'text', code, highlightedHtml }: CodeBlockClientProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="group my-6 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/90 shadow-sm dark:border-white/10 dark:bg-zinc-950/70">
      <div className="flex items-center justify-between border-b border-zinc-200/70 bg-white/70 px-4 py-2 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <Terminal className="h-3.5 w-3.5" />
          <span className="font-mono uppercase tracking-wider">{language || 'text'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="复制代码"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              <span>已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      {highlightedHtml ? (
        <div
          className="overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
