import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function BentoCard({ children, className, interactive = false }: BentoCardProps) {
  return (
    <div
      className={cn(
        'bento-surface relative overflow-hidden rounded-3xl transition-all duration-300',
        interactive &&
          'hover:-translate-y-0.5 hover:border-indigo-400/45 hover:shadow-[0_18px_40px_-22px_rgba(79,70,229,0.28)] dark:hover:border-indigo-400/35 dark:hover:shadow-[0_18px_42px_-20px_rgba(99,102,241,0.3)]',
        className
      )}
    >
      {children}
    </div>
  );
}
