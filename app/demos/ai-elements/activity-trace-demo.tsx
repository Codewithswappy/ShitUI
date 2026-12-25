'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { Search, Terminal as TerminalIcon, RotateCcw } from 'lucide-react';
import { Trace, TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLink, TraceLine, TraceIcon, TraceTitle, TraceDescription } from '@/components/ui/ai-elements/activity-trace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function AnimatedWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');
  const stepDelay = Math.min(0.02, 0.12 / Math.max(words.length, 1));

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, i) => (
        <motion.span
          key={`${i}-${word}`}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, delay: i * stepDelay, ease: EASE_OUT }}
          className="inline-block"
        >
          {word}
          {i < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
}

export function ActivityTraceDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    setRunning(true);
    const t = setTimeout(() => setRunning(false), 1600);
    return () => clearTimeout(t);
  }, [runId]);

  return (
    <LayoutGroup>
      <div className="flex min-h-[216px] w-full flex-col items-center justify-start p-4 pt-6">
        <div className="w-full max-w-md space-y-3">
          <Trace key={runId}>
            <TraceLine delay={0}>
              <TraceIcon>
                <Search className="h-3.5 w-3.5 stroke-[1.6]" />
              </TraceIcon>
              <TraceTitle>Searched workspace for rate limits</TraceTitle>
              <TraceDescription>12ms</TraceDescription>
            </TraceLine>

            <TraceCollapsible defaultExpanded>
              <TraceCollapsibleTrigger>
                <TraceLine delay={0.045}>
                  <TraceIcon>
                    <TerminalIcon className="h-3.5 w-3.5 stroke-[1.6]" />
                  </TraceIcon>
                  <TraceTitle>Ran node --version</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <code className="font-mono text-[11px] text-foreground">v22.14.0</code>
              </TraceCollapsibleContent>
            </TraceCollapsible>

            <TraceLink href="https://nextjs.org/docs">
              <TraceLine delay={0.09}>
                <TraceIcon>
                  <Search className="h-3.5 w-3.5 stroke-[1.6]" />
                </TraceIcon>
                <TraceTitle>Read Next.js caching reference</TraceTitle>
              </TraceLine>
            </TraceLink>

            <div role="status" aria-live="polite">
              <TraceLine delay={0.135} status={running ? 'running' : 'complete'}>
                <TraceIcon />
                <TraceTitle>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={running ? 'running-text' : 'done-text'}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="inline-block"
                    >
                      {running ? (
                        'Running integration suite...'
                      ) : (
                        <AnimatedWords text="Passed 14 integration checks" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </TraceTitle>
                <AnimatePresence initial={false}>
                  {!running && <TraceDescription key="dur">1.6s</TraceDescription>}
                </AnimatePresence>
              </TraceLine>
            </div>
          </Trace>

          <motion.div
            layout={prefersReducedMotion ? false : 'position'}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="pt-0.5"
          >
            <button
              type="button"
              onClick={() => setRunId((n) => n + 1)}
              className="group inline-flex min-h-9 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-muted/55 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.5)] [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-muted/40 dark:shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <motion.span
                key={runId}
                initial={prefersReducedMotion ? false : { rotate: -180 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.26, ease: EASE_OUT }}
                className="inline-flex"
                aria-hidden="true"
              >
                <RotateCcw className="h-3 w-3 stroke-[1.6] transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45" />
              </motion.span>
              <span>Replay</span>
            </button>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
}

export { ActivityTraceDemo as TraceDemo };
export default ActivityTraceDemo;
