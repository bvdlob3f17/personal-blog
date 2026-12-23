import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FolderKanban,
  MapPin,
  Pin,
  Sparkles,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import { getMoments, getPosts, getProjects } from '@/lib/content/repository';
import { cn, formatDate } from '@/lib/utils';
import { BentoCard } from '@/components/motion/BentoCard';
import { Reveal } from '@/components/motion/Reveal';
import { GithubIcon, SocialIcon } from '@/components/icons/BrandIcons';

export const revalidate = 300;

const STAGE_STYLES: Record<string, string> = {
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'Open Source': 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  WIP: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export default async function HomePage() {
  const [{ posts }, { moments }, { projects }] = await Promise.all([
    getPosts(),
    getMoments(),
    getProjects(),
  ]);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const latestPosts = posts.slice(0, 4);
  const latestMoment = moments[0] || null;

  return (
    <div className="space-y-14">
      {/* Asymmetric Bento Hero Grid */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Main Author Card (7 cols) */}
        <Reveal className="lg:col-span-7">
          <BentoCard className="relative flex h-full flex-col justify-between p-7 sm:p-9">
            <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-indigo-500/12 blur-3xl dark:bg-indigo-500/18" />
            <div className="pointer-events-none absolute -bottom-24 left-10 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-400/12" />

            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={siteConfig.avatar}
                      alt={siteConfig.author}
                      className="h-16 w-16 rounded-2xl object-cover shadow-md ring-2 ring-white/80 dark:ring-white/15"
                    />
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white dark:bg-zinc-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                      {siteConfig.author}
                    </h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{siteConfig.role}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  {siteConfig.status}
                </span>
              </div>

              <p className="mt-7 text-2xl font-bold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-[32px] sm:leading-[1.24]">
                {siteConfig.heroHeadline}
              </p>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {siteConfig.heroBio}
              </p>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-6 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <BookOpen className="h-4 w-4" />
                  浏览文章
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white/70 px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                >
                  <FolderKanban className="h-4 w-4" />
                  查看作品
                </Link>
              </div>

              <div className="flex items-center gap-1.5">
                {siteConfig.socials.map((s) => (
                  <Link
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/60 text-zinc-500 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                  >
                    <SocialIcon type={s.icon} />
                  </Link>
                ))}
              </div>
            </div>
          </BentoCard>
        </Reveal>

        {/* Right Stacked Bento Cards (5 cols) */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Stats & Stack Card */}
          <Reveal delay={0.06}>
            <BentoCard className="p-6">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5 font-medium uppercase tracking-wider">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  数字花园概览
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {siteConfig.location}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <Link
                  href="/blog"
                  className="rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 transition hover:border-indigo-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40"
                >
                  <p className="text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {posts.length}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">技术文章</p>
                </Link>
                <Link
                  href="/projects"
                  className="rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 transition hover:border-cyan-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-cyan-400/40"
                >
                  <p className="text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {projects.length}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">精选作品</p>
                </Link>
                <Link
                  href="/moments"
                  className="rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 transition hover:border-violet-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-violet-400/40"
                >
                  <p className="text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                    {moments.length}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">日常瞬间</p>
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {siteConfig.featuredStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-zinc-100/90 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </BentoCard>
          </Reveal>

          {/* Latest Moment Card */}
          <Reveal delay={0.12} className="flex-1">
            <Link href="/moments" className="group block h-full">
              <BentoCard interactive className="flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-medium text-violet-600 dark:bg-violet-400/15 dark:text-violet-300">
                      最新瞬间
                    </span>
                    {latestMoment && (
                      <span className="text-xs text-zinc-400">
                        {formatDate(latestMoment.publishedAt)}
                      </span>
                    )}
                  </div>

                  {latestMoment ? (
                    <>
                      {latestMoment.title && (
                        <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
                          {latestMoment.title}
                        </h2>
                      )}
                      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {latestMoment.content}
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                      还没有发布日常瞬间，在 Notion 中随时记下你的第一个想法吧。
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-300">
                  <span>进入时间线</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </BentoCard>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Featured Projects Section */}
      {displayProjects.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                精选作品
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                一些我近期设计、开发或正在打磨的数字产品与开源工具
              </p>
            </div>
            <Link
              href="/projects"
              className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300"
            >
              全部作品
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {displayProjects.map((project, idx) => (
              <Reveal key={project.id} delay={0.05 * idx}>
                <BentoCard interactive className="group flex h-full flex-col">
                  {project.cover && (
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-zinc-200/70 bg-zinc-100 dark:border-white/10 dark:bg-zinc-800/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.cover}
                        alt={project.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-zinc-950 dark:text-white">
                        {project.name}
                      </h3>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium',
                          STAGE_STYLES[project.stage] || STAGE_STYLES.Live
                        )}
                      >
                        {project.stage}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {project.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 dark:border-white/10">
                      <div className="flex min-w-0 flex-wrap gap-1">
                        {project.techStack.slice(0, 2).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500 dark:bg-white/5 dark:text-zinc-400"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.name} GitHub`}
                            className="text-zinc-400 transition hover:text-zinc-900 dark:hover:text-white"
                          >
                            <GithubIcon className="h-4 w-4" />
                          </a>
                        )}
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.name} Demo`}
                            className="text-zinc-400 transition hover:text-indigo-500 dark:hover:text-indigo-300"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </BentoCard>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Latest Articles Section */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              最新文章
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              关于全栈工程、设计系统与效率工具的深度沉淀
            </p>
          </div>
          <Link
            href="/blog"
            className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300"
          >
            全部文章
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {latestPosts.map((post, idx) => (
            <Reveal key={post.id} delay={0.05 * idx}>
              <Link href={`/blog/${post.slug}`} className="group block h-full">
                <BentoCard interactive className="flex h-full flex-col justify-between p-6">
                  <div>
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

                    <h3 className="mt-3 flex items-start justify-between gap-3 text-lg font-bold leading-snug tracking-tight text-zinc-950 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                      <span>{post.title}</span>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500 dark:text-zinc-600" />
                    </h3>

                    {post.summary && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {post.summary}
                      </p>
                    )}
                  </div>

                  {post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-zinc-100/90 px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-white/5 dark:text-zinc-400"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </BentoCard>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
