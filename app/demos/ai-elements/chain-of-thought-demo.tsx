'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { RotateCcw, Globe, FileCode2 } from 'lucide-react';
import { CodeBlock } from '@/components/ui/ai-elements/code-block';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { ChainOfThought, ChainOfThoughtHeader, ChainOfThoughtContent, ChainOfThoughtStep, ChainOfThoughtSearchResults, ChainOfThoughtSearchResult } from '@/components/ui/ai-elements/chain-of-thought';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function ChainOfThoughtDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [stage, setStage] = useState(1);

  useEffect(() => {
    setStage(1);
    const t1 = setTimeout(() => setStage(2), 1100);
    const t2 = setTimeout(() => setStage(3), 2300);
    const t3 = setTimeout(() => setStage(4), 3400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [runId]);

  const isRunning = stage < 4;

  return (
    <LayoutGroup>
      <div className="flex min-h-[320px] w-full flex-col items-center justify-start p-4 pt-6">
        <div className="w-full max-w-md space-y-3">
          <div className="flex justify-end">
            <Bubble align="end" variant="default">
              <BubbleContent>Why did EU checkout latency spike after 14:00?</BubbleContent>
            </Bubble>
          </div>

          <ChainOfThought defaultOpen>
            <ChainOfThoughtHeader status={isRunning ? 'running' : 'complete'}>
              {isRunning ? 'Investigating' : 'Investigated in 3 steps'}
            </ChainOfThoughtHeader>

            <ChainOfThoughtContent keepMounted>
              <ChainOfThoughtStep
                status={stage === 1 ? 'active' : 'complete'}
                label={stage === 1 ? 'Checking EU edge telemetry' : 'Checked EU edge telemetry'}
                defaultOpen
              >
                {stage >= 2 && (
                  <CodeBlock
                    size="sm"
                    highlight={false}
                    filename="eu-edge-p95.log"
                    code={`fra-01   412ms  (elevated)\nams-02   398ms  (elevated)\nlhr-01    44ms  (normal)`}
                  />
                )}
              </ChainOfThoughtStep>

              {stage >= 2 && (
                <ChainOfThoughtStep
                  status={stage === 2 ? 'active' : 'complete'}
                  label={
                    stage === 2
                      ? 'Searching provider status & CDN advisories'
                      : 'Searched provider status & CDN advisories'
                  }
                >
                  <ChainOfThoughtSearchResults>
                    <ChainOfThoughtSearchResult href="https://status.stripe.com">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      status.stripe.com
                    </ChainOfThoughtSearchResult>
                    <ChainOfThoughtSearchResult href="https://www.cloudflarestatus.com">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      cloudflarestatus.com
                    </ChainOfThoughtSearchResult>
                  </ChainOfThoughtSearchResults>
                </ChainOfThoughtStep>
              )}

              {stage >= 3 && (
                <ChainOfThoughtStep
                  status={stage === 3 ? 'active' : 'complete'}
                  label={
                    stage === 3
                      ? 'Inspecting payment webhook handler'
                      : 'Inspected payment webhook handler'
                  }
                >
                  <ChainOfThoughtSearchResults>
                    <ChainOfThoughtSearchResult>
                      <FileCode2 className="h-3 w-3" aria-hidden="true" />
                      api/webhooks/stripe.ts
                    </ChainOfThoughtSearchResult>
                    <ChainOfThoughtSearchResult>
                      <FileCode2 className="h-3 w-3" aria-hidden="true" />
                      lib/geo-router.ts
                    </ChainOfThoughtSearchResult>
                  </ChainOfThoughtSearchResults>
                </ChainOfThoughtStep>
              )}
            </ChainOfThoughtContent>
          </ChainOfThought>

          <div role="status" aria-live="polite" className="min-h-4">
            <AnimatePresence>
              {!isRunning && (
                <motion.p
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="text-xs leading-relaxed text-foreground/90"
                >
                  Frankfurt and Amsterdam edge nodes are processing webhook retries synchronously. Switching to async queue dispatch brings p95 latency back to ~48ms.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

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
export default ChainOfThoughtDemo;
