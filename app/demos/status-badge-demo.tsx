'use client';

import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { BadgeCheck, Bookmark, ArrowUpRight, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/components/status-badge';

export function StatusBadgeDemo() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex w-full max-w-lg flex-col items-center justify-center gap-3.5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="secondary">
          <BadgeCheck data-icon="inline-start" className="stroke-[1.6]" aria-hidden="true" />
          Verified
        </Badge>
        <Badge variant="outline">
          Bookmark
          <Bookmark data-icon="inline-end" className="stroke-[1.6]" aria-hidden="true" />
        </Badge>
        <Badge variant="destructive">
          <Loader2
            data-icon="inline-start"
            className={cn('stroke-[1.7]', !prefersReducedMotion && 'animate-spin')}
            aria-hidden="true"
          />
          Deleting
        </Badge>
        <Badge variant="secondary">
          Generating
          <Loader2
            data-icon="inline-end"
            className={cn('stroke-[1.7]', !prefersReducedMotion && 'animate-spin')}
            aria-hidden="true"
          />
        </Badge>
        <Badge
          variant="default"
          render={
            <a href="#badge-docs" onClick={(e) => e.preventDefault()} className="group">
              Open Link
              <ArrowUpRight
                data-icon="inline-end"
                className="stroke-[1.6] transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                aria-hidden="true"
              />
            </a>
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge className="bg-blue-500/12 text-blue-700 dark:bg-blue-400/18 dark:text-blue-300">
          Blue
        </Badge>
        <Badge className="bg-green-500/12 text-green-700 dark:bg-green-400/18 dark:text-green-300">
          Green
        </Badge>
        <Badge className="bg-sky-500/12 text-sky-700 dark:bg-sky-400/18 dark:text-sky-300">
          Sky
        </Badge>
        <Badge className="bg-purple-500/12 text-purple-700 dark:bg-purple-400/18 dark:text-purple-300">
          Purple
        </Badge>
        <Badge className="bg-red-500/12 text-red-700 dark:bg-red-400/18 dark:text-red-300">
          Red
        </Badge>
      </div>
    </div>
  );
}

export { StatusBadgeDemo as BadgeDemo };
export default StatusBadgeDemo;
