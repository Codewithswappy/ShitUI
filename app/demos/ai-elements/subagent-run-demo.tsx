'use client';

import { useEffect, useState } from 'react';
import { LayoutGroup } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Subagent, type SubagentToolCall } from '@/components/ui/ai-elements/subagent-run';

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Subagent Stream + Details + Error States)               */
/* -------------------------------------------------------------------------- */

const LIVE_TOOLS: Omit<SubagentToolCall, 'status'>[] = [
  { id: 'tc1', title: 'Ran grep -rn webhookSecret src' },
  { id: 'tc2', title: 'Read src/webhooks/verify.ts' },
  { id: 'tc3', title: 'Checked replay window config' },
];

export function SubagentRunDemo() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage >= 4) return;
    const timer = setTimeout(() => setStage((s) => s + 1), stage === 0 ? 550 : 750);
    return () => clearTimeout(timer);
  }, [stage]);

  const isRunning = stage < 4;
  const visibleCount = Math.min(stage, LIVE_TOOLS.length);
  const liveCalls: SubagentToolCall[] = LIVE_TOOLS.slice(0, visibleCount).map((t, idx) => ({
    ...t,
    status: isRunning && idx === visibleCount - 1 ? 'running' : 'done',
  }));

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {isRunning ? 'Subagent streaming…' : 'Subagent finished'}
        </span>
        <button
          type="button"
          onClick={() => setStage(0)}
          className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <RotateCcw
            className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
            aria-hidden="true"
          />
          <span>Replay</span>
        </button>
      </div>

      <LayoutGroup>
        <Subagent
          title={isRunning ? 'Running the research agent' : 'Ran the research agent'}
          status={isRunning ? 'running' : 'done'}
          model="claude-sonnet-4-5"
          elapsed={isRunning ? undefined : '1.8s'}
          task="Verify webhook signature validation and replay window configuration."
          toolsUsed={['grep', 'read_file']}
          defaultOpen
          toolCalls={liveCalls}
          result={
            isRunning
              ? undefined
              : 'Signatures are verified with HMAC-SHA256 using a 5-minute replay window.'
          }
        />
      </LayoutGroup>
    </div>
  );
}

export { SubagentRunDemo as SubagentDemo };
export default SubagentRunDemo;
