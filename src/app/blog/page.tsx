import type { Metadata } from 'next';
import { getPosts } from '@/lib/content/repository';
import { BlogListClient } from '@/components/blog/BlogListClient';
import { Reveal } from '@/components/motion/Reveal';

export const revalidate = 300;

export const metadata: Metadata = {
  title: '文章',
  description: '技术笔记、架构思考与设计工程实践。',
};

export default async function BlogPage() {
  const { posts } = await getPosts();

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300">
            Articles · {posts.length}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            文章与笔记
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            记录全栈开发、界面交互与工具搭建过程中的思考，内容实时同步自 Notion 数据库。
          </p>
        </div>
      </Reveal>

      <BlogListClient posts={posts} />
    </div>
  );
}
