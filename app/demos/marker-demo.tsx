'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, FileText, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThinkingOrb } from '@/components/ui/ai-elements/thinking-orb';
import { Marker, MarkerIcon, MarkerContent } from '@/components/ui/components/marker';

export function MarkerDemo() {
  const [compacting, setCompacting] = useState(true);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    setCompacting(true);
    const timer = setTimeout(() => setCompacting(false), 2200);
    return () => clearTimeout(timer);
  }, [runId]);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3.5 p-2 text-xs">
      <Marker variant="separator">
        <MarkerContent className="px-1.5 text-[11px]">Today</MarkerContent>
      </Marker>

      <Marker>
        <MarkerIcon>
          <CheckCircle2 className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400" />
        </MarkerIcon>
        <MarkerContent>Explored 4 files</MarkerContent>
      </Marker>

      <Marker variant="border">
        <MarkerIcon>
          <FileText className="h-3.5 w-3.5 stroke-[1.6]" />
        </MarkerIcon>
        <MarkerContent>Opened implementation notes</MarkerContent>
      </Marker>

      <div className="flex items-center justify-between gap-2">
        {compacting ? (
          <Marker role="status">
            <MarkerIcon>
              <ThinkingOrb state="working" size={14} />
            </MarkerIcon>
            <MarkerContent shimmer>Compacting conversation context</MarkerContent>
          </Marker>
        ) : (
          <Marker role="status">
            <MarkerIcon>
              <CheckCircle2 className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400" />
            </MarkerIcon>
            <MarkerContent>Conversation context compacted</MarkerContent>
          </Marker>
        )}

        {!compacting && (
          <button
            type="button"
            onClick={() => setRunId((r) => r + 1)}
            aria-label="Replay status"
            className="text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-ring inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-95"
          >
            <RotateCcw className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          </button>
        )}
      </div>

      <Marker
        render={(props) => (
          <a
            {...props}
            href="#pull-request"
            onClick={(e) => e.preventDefault()}
            className={cn(
              props.className,
              'group/m-link -mx-1.5 inline-flex min-h-7 w-fit cursor-pointer rounded-lg px-1.5 transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.98] dark:hover:bg-foreground/[0.06]'
            )}
          />
        )}
      >
        <MarkerIcon>
          <FileText className="h-3.5 w-3.5 stroke-[1.6]" />
        </MarkerIcon>
        <MarkerContent className="inline-flex items-center gap-1">
          <span>View the pull request</span>
          <ArrowUpRight
            className="text-muted-foreground/70 h-3 w-3 transition-transform duration-150 group-hover/m-link:translate-x-[1.5px] group-hover/m-link:-translate-y-[1.5px]"
            aria-hidden="true"
          />
        </MarkerContent>
      </Marker>
    </div>
  );
}

export default MarkerDemo;
