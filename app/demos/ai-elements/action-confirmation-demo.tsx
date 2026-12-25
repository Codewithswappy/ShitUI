'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { ThinkingOrb } from '@/components/ui/ai-elements/thinking-orb';
import { useTheme } from 'next-themes';
import { RotateCcw, Check } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { Trace, TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLine, TraceIcon, TraceTitle } from '@/components/ui/ai-elements/activity-trace';
import { ActionConfirmation, type ConfirmationState } from '@/components/ui/ai-elements/action-confirmation';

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
  const stepDelay = Math.min(0.02, 0.14 / Math.max(words.length, 1));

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

export function ActionConfirmationDemo() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState<'thinking' | 'asking' | 'approved' | 'denied'>('thinking');

  useEffect(() => {
    setPhase('thinking');
    const t = setTimeout(() => setPhase('asking'), 1200);
    return () => clearTimeout(t);
  }, [runId]);

  const isThinking = phase === 'thinking';
  const confState: ConfirmationState =
    phase === 'approved'
      ? 'output-available'
      : phase === 'denied'
        ? 'output-denied'
        : 'approval-requested';

  return (
    <LayoutGroup>
      <div className="flex min-h-[248px] w-full flex-col items-center justify-start p-4 pt-6">
        <div className="w-full max-w-md space-y-3">
          <div className="flex justify-end">
            <Bubble align="end" variant="default">
              <BubbleContent>Rotate the staging API keys before release.</BubbleContent>
            </Bubble>
          </div>

          <Trace>
            <TraceCollapsible isExpanded={isThinking} defaultExpanded>
              <TraceCollapsibleTrigger>
                <TraceLine status={isThinking ? 'running' : undefined}>
                  <TraceIcon>
                    <AnimatePresence mode="wait" initial={false}>
                      {isThinking ? (
                        <motion.span
                          key="orb"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center justify-center"
                        >
                          <ThinkingOrb state="solving" size={18} dark={resolvedTheme === 'dark'} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="done-check"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center justify-center text-emerald-600 dark:text-emerald-400"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.2]" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </TraceIcon>
                  <TraceTitle>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={isThinking ? 'thinking-label' : 'thought-label'}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.16, ease: EASE_OUT }}
                        className="inline-block"
                      >
                        {isThinking ? 'Thinking' : 'Thought'}
                      </motion.span>
                    </AnimatePresence>
                  </TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  <AnimatedWords text="Rotating staging keys invalidates active test tokens, so I should ask before running the command." />
                </p>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>

          <AnimatePresence mode="popLayout" initial={false}>
            {!isThinking && (
              <motion.div
                key="confirmation-slot"
                layout={prefersReducedMotion ? false : 'position'}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <ActionConfirmation
                  title="Run env-vault rotate --env staging?"
                  description="Applies new key rotation in the staging workspace."
                  command="env-vault rotate --env staging"
                  state={confState}
                  onApprove={() => setPhase('approved')}
                  onDeny={() => setPhase('denied')}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            layout={prefersReducedMotion ? false : 'position'}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            role="status"
            aria-live="polite"
            className="min-h-4"
          >
            <AnimatePresence mode="wait" initial={false}>
              {(phase === 'approved' || phase === 'denied') && (
                <motion.p
                  key={phase}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="text-xs leading-relaxed text-foreground/90"
                >
                  <AnimatedWords
                    text={
                      phase === 'approved'
                        ? 'Rotated staging API keys and updated the active vault.'
                        : 'Left the existing staging API keys unchanged.'
                    }
                  />
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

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
              <span>Reset</span>
            </button>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
}

export { ActionConfirmationDemo as ConfirmationDemo };
export default ActionConfirmationDemo;
