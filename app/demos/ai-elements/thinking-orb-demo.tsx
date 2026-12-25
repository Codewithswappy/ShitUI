'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Magnet, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  THINKING_ORB_STATES,
  ThinkingOrb,
  type ThinkingOrbState,
} from '@/components/ui/ai-elements/thinking-orb';

const SPRING_SNAPPY = { type: 'spring', duration: 0.28, bounce: 0 } as const;

export function ThinkingOrbDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [orbState, setOrbState] = useState<ThinkingOrbState>('working');
  const [size, setSize] = useState<20 | 32 | 64>(64);
  const [cursorGravity, setCursorGravity] = useState(true);
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-5 p-4">
      <div className="flex h-24 w-24 items-center justify-center">
        <ThinkingOrb
          state={orbState}
          size={size}
          cursorGravity={cursorGravity}
          paused={paused}
        />
      </div>

      {/* State selector */}
      <div
        role="radiogroup"
        aria-label="Orb state"
        className="flex max-w-md flex-wrap justify-center gap-1 rounded-2xl border-[0.5px] border-border/70 bg-muted/45 p-1"
      >
        {THINKING_ORB_STATES.map((s) => {
          const active = orbState === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setOrbState(s)}
              className={cn(
                'relative min-h-7 cursor-pointer rounded-full px-2.5 py-1 text-[11px] capitalize [-webkit-tap-highlight-color:transparent] transition-[color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active
                  ? 'font-medium text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {active && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : 'orb-state-pill'}
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-full bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-800 dark:shadow-none"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-[1]">{s}</span>
            </button>
          );
        })}
      </div>

      {/* Size, Cursor Gravity & Pause */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div
          role="radiogroup"
          aria-label="Orb size"
          className="inline-flex items-center gap-0.5 rounded-full border-[0.5px] border-border/70 bg-muted/45 p-0.5"
        >
          {([20, 32, 64] as const).map((sz) => {
            const active = size === sz;
            return (
              <button
                key={sz}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSize(sz)}
                className={cn(
                  'relative min-h-6 cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] tabular-nums [-webkit-tap-highlight-color:transparent] transition-[color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'orb-size-pill'}
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-neutral-800 dark:shadow-none"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-[1]">{sz}px</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={cursorGravity}
          onClick={() => setCursorGravity((v) => !v)}
          className={cn(
            'inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-full border-[0.5px] px-2.5 py-1 text-[11px] [-webkit-tap-highlight-color:transparent] transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            cursorGravity
              ? 'border-border bg-background font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-neutral-800 dark:shadow-none'
              : 'border-border/70 bg-muted/45 text-muted-foreground hover:text-foreground'
          )}
        >
          <Magnet className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          <span>Gravity</span>
        </button>

        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((v) => !v)}
          className={cn(
            'inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-full border-[0.5px] px-2.5 py-1 text-[11px] [-webkit-tap-highlight-color:transparent] transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            paused
              ? 'border-border bg-background font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-neutral-800 dark:shadow-none'
              : 'border-border/70 bg-muted/45 text-muted-foreground hover:text-foreground'
          )}
        >
          {paused ? (
            <>
              <Play className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
              <span>Resume</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default ThinkingOrbDemo;
