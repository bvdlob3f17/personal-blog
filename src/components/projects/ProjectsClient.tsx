'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import type { ProjectItem, ProjectStage } from '@/types/content';
import { cn } from '@/lib/utils';
import { BentoCard } from '@/components/motion/BentoCard';
import { GithubIcon } from '@/components/icons/BrandIcons';

const STAGE_STYLES: Record<ProjectStage, string> = {
  Live: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  'Open Source': 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  WIP: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

const STAGES: Array<'全部' | ProjectStage> = ['全部', 'Live', 'Open Source', 'WIP'];

export function ProjectsClient({ projects }: { projects: ProjectItem[] }) {
  const [stage, setStage] = useState<'全部' | ProjectStage>('全部');

  const filtered = useMemo(() => {
    if (stage === '全部') return projects;
    return projects.filter((p) => p.stage === stage);
  }, [projects, stage]);

  return (
    <div className="space-y-6">
      <BentoCard className="p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStage(item)}
              className={cn(
                'rounded-xl px-3.5 py-1.5 text-sm font-medium transition',
                stage === item
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100'
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </BentoCard>

      {filtered.length === 0 ? (
        <BentoCard className="p-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
          暂无该状态下的项目。
        </BentoCard>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((project) => (
            <BentoCard key={project.id} interactive className="group flex flex-col">
              {project.cover && (
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-200/70 bg-zinc-100 dark:border-white/10 dark:bg-zinc-800/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.cover}
                    alt={project.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  {project.featured && (
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-zinc-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                      <Sparkles className="h-3 w-3 text-amber-300" />
                      精选
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {project.name}
                  </h2>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      STAGE_STYLES[project.stage]
                    )}
                  >
                    {project.stage}
                  </span>
                </div>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {project.description}
                </p>

                {project.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg bg-zinc-100/90 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-white/5 dark:text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {(project.demoUrl || project.repoUrl) && (
                  <div className="mt-5 flex items-center gap-2.5 border-t border-zinc-200/70 pt-4 dark:border-white/10">
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        在线预览
                      </a>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white/60 px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
                      >
                        <GithubIcon className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}
                  </div>
                )}
              </div>
            </BentoCard>
          ))}
        </div>
      )}
    </div>
  );
}
