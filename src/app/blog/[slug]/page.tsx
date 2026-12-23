import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, Pin } from 'lucide-react';
import { getPostBySlug, getPosts } from '@/lib/content/repository';
import { formatDate } from '@/lib/utils';
import { BentoCard } from '@/components/motion/BentoCard';
import { NotionRenderer } from '@/components/blog/NotionRenderer';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { GiscusComments } from '@/components/blog/GiscusComments';

export const revalidate = 300;

export async function generateStaticParams() {
  const { posts } = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getPostBySlug(slug);
  if (!post) {
    return { title: '文章未找到' };
  }
  return {
    title: post.title,
    description: post.summary || post.title,
    openGraph: {
      title: post.title,
      description: post.summary || post.title,
      type: 'article',
      publishedTime: post.publishedAt,
      ...(post.cover ? { images: [post.cover] } : {}),
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { post, prev, next } = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        返回文章列表
      </Link>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="min-w-0">
          <BentoCard className="p-6 sm:p-10">
            {/* Article Header */}
            <header className="border-b border-zinc-200/70 pb-7 dark:border-white/10">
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
                  预计阅读 {post.readingTime} 分钟
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                {post.title}
              </h1>

              {post.summary && (
                <p className="mt-4 text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {post.summary}
                </p>
              )}

              {post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg bg-zinc-100/90 px-2.5 py-1 text-xs font-medium text-zinc-500 dark:bg-white/5 dark:text-zinc-400"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {post.cover && (
                <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.cover}
                    alt={post.title}
                    className="max-h-[420px] w-full object-cover"
                  />
                </div>
              )}
            </header>

            {/* Body */}
            <div className="pt-4">
              {post.blocks.length > 0 ? (
                <NotionRenderer blocks={post.blocks} />
              ) : (
                <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  这篇文章暂时还没有正文内容。
                </p>
              )}
            </div>
          </BentoCard>

          {/* Prev / Next Navigation */}
          {(prev || next) && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {prev ? (
                <Link href={`/blog/${prev.slug}`} className="group block">
                  <BentoCard interactive className="h-full p-5">
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                      <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                      上一篇
                    </span>
                    <p className="mt-1.5 line-clamp-1 font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                      {prev.title}
                    </p>
                  </BentoCard>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link href={`/blog/${next.slug}`} className="group block">
                  <BentoCard interactive className="h-full p-5 text-right">
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                      下一篇
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <p className="mt-1.5 line-clamp-1 font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                      {next.title}
                    </p>
                  </BentoCard>
                </Link>
              )}
            </div>
          )}

          <GiscusComments term={post.slug} />
        </div>

        <TableOfContents items={post.toc} />
      </div>
    </div>
  );
}
