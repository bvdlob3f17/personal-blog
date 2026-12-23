import type { Metadata } from 'next';
import { getMoments } from '@/lib/content/repository';
import { MomentsClient } from '@/components/moments/MomentsClient';
import { Reveal } from '@/components/motion/Reveal';

export const revalidate = 300;

export const metadata: Metadata = {
  title: '瞬间',
  description: '随手记下的日常片段、灵感与摄影。',
};

export default async function MomentsPage() {
  const { moments } = await getMoments();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Reveal>
        <div>
          <span className="inline-flex rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-600 dark:bg-violet-400/15 dark:text-violet-300">
            Moments · {moments.length}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            日常瞬间
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            不必每件事都写成一篇长文——这里记录生活碎片、随手拍下的照片与一闪而过的念头。
          </p>
        </div>
      </Reveal>

      <MomentsClient moments={moments} />
    </div>
  );
}
