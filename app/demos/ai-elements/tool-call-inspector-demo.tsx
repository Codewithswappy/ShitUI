'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { RotateCcw } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { ToolCall, type ToolStatus } from '@/components/ui/ai-elements/tool-call-inspector';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface DemoStep {
  id: string;
  runningTitle: string;
  doneTitle: string;
  status: ToolStatus;
  output?: string;
  errorText?: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'node',
    runningTitle: 'Running node --version',
    doneTitle: 'Ran node --version',
    status: 'success',
    output: 'v24.1.0',
  },
  {
    id: 'npm',
    runningTitle: 'Running npm --version',
    doneTitle: 'Ran npm --version',
    status: 'success',
    output: '11.2.0',
  },
  {
    id: 'pnpm',
    runningTitle: 'Running pnpm --version',
    doneTitle: 'Failed to run pnpm --version',
    status: 'error',
    errorText: 'zsh: command not found: pnpm',
  },
];

export function ToolCallInspectorDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<number>(3);
  const [replayCount, setReplayCount] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const replay = () => {
    clearTimers();
    setReplayCount((c) => c + 1);
    setPhase(0);
    timersRef.current.push(
      setTimeout(() => setPhase(1), 650),
      setTimeout(() => setPhase(2), 1300),
      setTimeout(() => setPhase(3), 1950)
    );
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3.5 p-2">
      <div className="flex justify-end">
        <Bubble align="end" variant="secondary">
          <BubbleContent>Which package managers are installed?</BubbleContent>
        </Bubble>
      </div>

      <div className="space-y-1.5">
        {DEMO_STEPS.map((step, index) => {
          if (index > phase) return null;
          const isRunning = index === phase && phase < DEMO_STEPS.length;
          return (
            <ToolCall
              key={step.id}
              name={step.id}
              title={isRunning ? step.runningTitle : step.doneTitle}
              status={isRunning ? 'running' : step.status}
              output={isRunning ? undefined : step.output}
              errorText={isRunning ? undefined : step.errorText}
            />
          );
        })}
      </div>

      <AnimatePresence>
        {phase >= DEMO_STEPS.length && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="space-y-3 pt-0.5"
          >
            <p className="text-foreground text-xs leading-relaxed">
              Node 24 and npm 11 are installed. pnpm is not.
            </p>
            <button
              type="button"
              onClick={replay}
              className={cn(
                'border-border/80 bg-background text-foreground inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium [-webkit-tap-highlight-color:transparent] sm:min-h-7',
                'hover:bg-muted/60 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96]',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
              )}
            >
              <motion.span
                key={replayCount}
                initial={prefersReducedMotion ? false : { rotate: -180 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className="inline-flex items-center"
              >
                <RotateCcw className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
              </motion.span>
              <span>Replay</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ToolCallInspectorDemo as ToolCallDemo };
export default ToolCallInspectorDemo;
