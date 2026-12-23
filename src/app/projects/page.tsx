import type { Metadata } from 'next';
import { getProjects } from '@/lib/content/repository';
import { ProjectsClient } from '@/components/projects/ProjectsClient';
import { Reveal } from '@/components/motion/Reveal';

export const revalidate = 300;

export const metadata: Metadata = {
  title: '作品集',
  description: '个人产品、开源项目与设计工程实验。',
};

export default async function ProjectsPage() {
  const { projects } = await getProjects();

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
            Projects · {projects.length}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            作品与实验
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            从解决自己的一个小痛点开始，把想法打磨成可以直接使用、开源或持续演进的作品。
          </p>
        </div>
      </Reveal>

      <ProjectsClient projects={projects} />
    </div>
  );
}
