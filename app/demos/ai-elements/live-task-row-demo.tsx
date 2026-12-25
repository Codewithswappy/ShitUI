'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Trace } from '@/components/ui/ai-elements/activity-trace';
import { type ThinkingOrbState } from '@/components/ui/ai-elements/thinking-orb';
import { Task, type TaskStep } from '@/components/ui/ai-elements/live-task-row';

const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Multi-Task Agent Stream, No Outer Card)           */
/* -------------------------------------------------------------------------- */

const TASK_1_STEPS: TaskStep[] = [
  { id: 't1-1', kind: 'search', label: 'Search', file: 'app/page.tsx' },
  {
    id: 't1-2',
    kind: 'read',
    label: 'Read',
    file: 'app/page.tsx',
    href: 'https://nextjs.org/docs/app',
  },
];

const TASK_2_STEPS: TaskStep[] = [
  { id: 't2-1', kind: 'search', label: 'Scan exports in', file: 'app/layout.tsx' },
  { id: 't2-2', kind: 'edit', label: 'Update OpenGraph tags in', file: 'app/page.tsx' },
  { id: 't2-3', kind: 'command', label: 'Verify route types with tsc' },
];

const MAX_STAGE = 6;

export function LiveTaskRowDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    if (stage >= MAX_STAGE) return;
    const delay = stage === 0 ? 550 : 750;
    const timer = setTimeout(() => setStage((s) => s + 1), delay);
    return () => clearTimeout(timer);
  }, [stage]);

  const task1Done = stage >= 3;
  const task1VisibleCount = Math.min(stage, TASK_1_STEPS.length);
  const task1Steps: TaskStep[] = TASK_1_STEPS.slice(0, task1VisibleCount).map((s, idx) => ({
    ...s,
    status: !task1Done && idx === task1VisibleCount - 1 ? 'running' : 'done',
  }));
  const task1Orb: ThinkingOrbState =
    task1VisibleCount <= 1 ? 'searching' : 'listening';

  const showTask2 = stage >= 3;
  const task2Done = stage >= 6;
  const task2VisibleCount = showTask2 ? Math.min(stage - 2, TASK_2_STEPS.length) : 0;
  const task2Steps: TaskStep[] = TASK_2_STEPS.slice(0, task2VisibleCount).map((s, idx) => ({
    ...s,
    status: !task2Done && idx === task2VisibleCount - 1 ? 'running' : 'done',
  }));
  const task2Orb: ThinkingOrbState =
    task2VisibleCount <= 1 ? 'searching' : task2VisibleCount === 2 ? 'shaping' : 'working';

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {stage < MAX_STAGE ? 'Streaming agent tasks…' : 'Sequential tasks · Completed'}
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
        <Trace>
          <Task
            title={task1Done ? 'Found the project files' : 'Finding the project files'}
            status={task1Done ? 'done' : 'running'}
            orbState={task1Orb}
            elapsed={task1Done ? '0.8s' : undefined}
            steps={task1Steps}
          />

          <AnimatePresence>
            {showTask2 && (
              <motion.div
                key="task-2"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6, filter: 'blur(3px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
              >
                <Task
                  title={task2Done ? 'Updated the page metadata' : 'Updating the page metadata'}
                  status={task2Done ? 'done' : 'running'}
                  orbState={task2Orb}
                  elapsed={task2Done ? '1.4s' : undefined}
                  steps={task2Steps}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </Trace>
      </LayoutGroup>
    </div>
  );
}

export { LiveTaskRowDemo as TaskDemo };
export default LiveTaskRowDemo;
