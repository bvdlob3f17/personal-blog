import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { SocialIcon } from '@/components/icons/BrandIcons';

export function Footer() {
  return (
    <footer className="mx-auto mt-20 max-w-6xl px-4 pb-12 sm:px-6">
      <div className="bento-surface flex flex-col items-center justify-between gap-4 rounded-3xl px-6 py-5 text-sm text-zinc-500 dark:text-zinc-400 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
            {siteConfig.fullTitle}
          </span>
          <span className="hidden text-zinc-300 dark:text-zinc-700 sm:inline">·</span>
          <span>
            © {siteConfig.copyrightYear} {siteConfig.author}
          </span>
          <span className="hidden text-zinc-300 dark:text-zinc-700 md:inline">·</span>
          <span className="hidden md:inline">Powered by Next.js, Notion &amp; Vercel</span>
        </div>

        <div className="flex items-center gap-2">
          {siteConfig.socials.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              target={s.href.startsWith('http') ? '_blank' : undefined}
              rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
              aria-label={s.label}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/70 bg-white/50 text-zinc-500 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
            >
              <SocialIcon type={s.icon} />
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
