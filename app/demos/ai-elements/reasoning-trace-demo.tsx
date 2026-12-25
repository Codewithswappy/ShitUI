'use client';

import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { ReasoningStream, ReasoningTrigger, ReasoningContent } from '@/components/ui/ai-elements/reasoning-trace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const STREAM_WORDS =
  'Checking Acme Corp’s 18 active seats against annual enterprise tiers… Multi-year seat count qualifies for the 20% volume discount and onboarding credits. Summarizing the pricing breakdown cleanly.'.split(
    ' '
  );

export function ReasoningTraceDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [streamRunId, setStreamRunId] = useState(0);
  const [streamText, setStreamText] = useState('');
  const [isStreamActive, setIsStreamActive] = useState(true);
  const [streamDuration, setStreamDuration] = useState<number | undefined>(undefined);

  useEffect(() => {
    setStreamText('');
    setIsStreamActive(true);
    setStreamDuration(undefined);

    let cancelled = false;
    let wordIndex = 0;
    let intervalId: ReturnType<typeof setInterval> | undefined;
    let finishTimeoutId: ReturnType<typeof setTimeout> | undefined;

    const startTimeoutId = setTimeout(() => {
      if (cancelled) return;
      wordIndex = 1;
      setStreamText(STREAM_WORDS[0]);

      intervalId = setInterval(() => {
        if (cancelled) return;
        wordIndex += 1;
        if (wordIndex <= STREAM_WORDS.length) {
          setStreamText(STREAM_WORDS.slice(0, wordIndex).join(' '));
        }
        if (wordIndex >= STREAM_WORDS.length) {
          if (intervalId) clearInterval(intervalId);
          finishTimeoutId = setTimeout(() => {
            if (!cancelled) {
              setIsStreamActive(false);
              setStreamDuration(Number(((180 + STREAM_WORDS.length * 50) / 1000).toFixed(1)));
            }
          }, 420);
        }
      }, 50);
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(startTimeoutId);
      if (intervalId) clearInterval(intervalId);
      if (finishTimeoutId) clearTimeout(finishTimeoutId);
    };
  }, [streamRunId]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3.5 p-2">
      <div className="flex justify-end">
        <Bubble align="end" variant="default">
          <BubbleContent>
            Does Acme Corp qualify for an annual upgrade discount on 18 seats?
          </BubbleContent>
        </Bubble>
      </div>

      <div className="min-h-[120px] space-y-3">
        <ReasoningStream isStreaming={isStreamActive} duration={streamDuration}>
          <ReasoningTrigger />
          <ReasoningContent>{streamText}</ReasoningContent>
        </ReasoningStream>

        {!isStreamActive && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="pl-1 text-xs leading-relaxed text-foreground/90"
          >
            Yes — Acme Corp qualifies for the 20% annual volume discount on 18 seats.
          </motion.p>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => setStreamRunId((n) => n + 1)}
            className="inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border/75 bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-colors duration-150 hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReasoningTraceDemo;
