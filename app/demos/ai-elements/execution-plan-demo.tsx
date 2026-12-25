'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Plan, type PlanStep } from '@/components/ui/ai-elements/execution-plan';

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Plan Progression + Plan with Details)                   */
/* -------------------------------------------------------------------------- */

const INITIAL_STEPS: PlanStep[] = [
  { id: '1', title: 'Design signed webhook payload', status: 'active' },
  { id: '2', title: 'Add idempotency key store', status: 'pending' },
  { id: '3', title: 'Configure dead-letter retry queue', status: 'pending' },
  { id: '4', title: 'Run delivery latency benchmarks', status: 'pending' },
];

export function ExecutionPlanDemo() {
  const [steps, setSteps] = useState<PlanStep[]>(INITIAL_STEPS);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (tick >= INITIAL_STEPS.length) return;
    const timer = setTimeout(() => {
      setSteps((prev) =>
        prev.map((s, idx) => {
          if (idx <= tick) return { ...s, status: 'done' };
          if (idx === tick + 1) return { ...s, status: 'active' };
          return s;
        })
      );
      setTick((t) => t + 1);
    }, 1050);
    return () => clearTimeout(timer);
  }, [tick]);

  const replay = () => {
    setSteps(INITIAL_STEPS);
    setTick(0);
  };

  const isStreaming = tick < INITIAL_STEPS.length;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {isStreaming ? 'Executing plan…' : 'Plan complete'}
        </span>
        <button
          type="button"
          onClick={replay}
          className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <RotateCcw
            className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
            aria-hidden="true"
          />
          <span>Replay</span>
        </button>
      </div>

      <Plan
        title="Plan: ship multi-region webhooks"
        steps={steps}
        isStreaming={isStreaming}
        autoCollapse
      />
    </div>
  );
}

export { ExecutionPlanDemo as PlanDemo };
export default ExecutionPlanDemo;
