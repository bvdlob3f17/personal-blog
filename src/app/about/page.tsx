import type { Metadata } from 'next';
import { ArrowUpRight, Heart, MapPin, Sparkles } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { BentoCard } from '@/components/motion/BentoCard';
import { Reveal } from '@/components/motion/Reveal';
import { SocialIcon } from '@/components/icons/BrandIcons';

export const metadata: Metadata = {
  title: '关于',
  description: `关于 ${siteConfig.author}、技术栈、经历与友情链接。`,
};

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Intro Bento Grid */}
      <section className="grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <BentoCard className="h-full p-7 sm:p-9">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              About Me
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              你好，我是 {siteConfig.author}
            </h1>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-zinc-600 dark:text-zinc-300">
              {siteConfig.aboutBio.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </BentoCard>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-4">
          <BentoCard className="flex h-full flex-col justify-between p-7">
            <div className="flex flex-col items-center text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.avatar}
                alt={siteConfig.author}
                className="h-24 w-24 rounded-3xl object-cover shadow-md ring-2 ring-white/80 dark:ring-white/15"
              />
              <h2 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                {siteConfig.author}
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{siteConfig.role}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-400">
                <MapPin className="h-3.5 w-3.5" />
                {siteConfig.location}
              </p>
            </div>

            <div className="mt-6 space-y-2 border-t border-zinc-200/70 pt-5 dark:border-white/10">
              {siteConfig.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-white/50 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <SocialIcon type={s.icon} />
                    {s.label}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                </a>
              ))}
            </div>
          </BentoCard>
        </Reveal>
      </section>

      {/* Tech Stack Matrix */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
          常用技术栈
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {siteConfig.stackGroups.map((group) => (
            <BentoCard key={group.title} className="p-6">
              <h3 className="text-base font-bold text-zinc-950 dark:text-white">{group.title}</h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{group.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-xl border border-zinc-200/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </BentoCard>
          ))}
        </div>
      </section>

      {/* Experience Timeline */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
          经历与轨迹
        </h2>
        <BentoCard className="p-6 sm:p-8">
          <div className="space-y-6">
            {siteConfig.timeline.map((item, idx) => (
              <div
                key={item.period}
                className="flex flex-col gap-2 border-b border-zinc-200/70 pb-6 last:border-b-0 last:pb-0 dark:border-white/10 sm:flex-row sm:items-start sm:gap-8"
              >
                <span className="shrink-0 font-mono text-xs font-medium text-indigo-600 dark:text-indigo-300 sm:w-32 sm:pt-1">
                  {item.period}
                </span>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-zinc-950 dark:text-white">
                    {item.role}
                  </h3>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    {item.org}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {item.summary}
                  </p>
                </div>
                {idx === 0 && (
                  <span className="self-start rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    Current
                  </span>
                )}
              </div>
            ))}
          </div>
        </BentoCard>
      </section>

      {/* Friends / Links */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-500" />
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            友链与灵感来源
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.friends.map((friend) => (
            <a
              key={friend.name}
              href={friend.url}
              target="_blank"
              rel="noreferrer"
              className="group block"
            >
              <BentoCard interactive className="flex h-full flex-col p-5">
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${friend.accent} text-xs font-bold text-white shadow-sm`}
                  >
                    {friend.avatarText}
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500 dark:text-zinc-600" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-zinc-950 dark:text-white">
                  {friend.name}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {friend.description}
                </p>
              </BentoCard>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
