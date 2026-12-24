'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export interface SnowCapProps {
  children: React.ReactNode;
  /** Optional snow cap thickness: 'sm' | 'md' | 'lg' */
  depth?: 'sm' | 'md' | 'lg';
  /** Show subtle twinkling frost sparkles on the cap */
  sparkle?: boolean;
  className?: string;
}

/**
 * Reusable winter snow-cap wrapper that rests a soft, dimensional snow drift
 * on top of any button, badge, pill, or card.
 */
export function SnowCap({
  children,
  depth = 'md',
  sparkle = true,
  className,
}: SnowCapProps) {
  const capHeight = depth === 'sm' ? 'h-2.5' : depth === 'lg' ? 'h-4' : 'h-3';
  const topOffset = depth === 'sm' ? '-top-1.5' : depth === 'lg' ? '-top-2.5' : '-top-2';

  return (
    <div className={cn('relative inline-flex', className)}>
      {children}

      {/* Organic snow cap resting on top edge */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-1.5 z-20 overflow-visible',
          topOffset,
          capHeight
        )}
      >
        <svg
          viewBox="0 0 120 18"
          preserveAspectRatio="none"
          className="h-full w-full drop-shadow-[0_1px_2px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_1px_4px_rgba(255,255,255,0.22)]"
        >
          <path
            d="M2,13 C8,4 18,3 28,8 C38,2 52,2 62,7 C74,1 88,3 98,8 C106,4 114,6 118,13 C112,15 104,13 94,15 C82,17 70,13 58,15 C44,17 32,13 20,15 C11,16 5,14 2,13 Z"
            className="fill-white"
          />
          <path
            d="M6,11 C16,5 28,6 38,9 C48,4 64,4 74,8 C86,4 100,5 113,11"
            fill="none"
            stroke="rgba(226,232,240,0.75)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>

        {sparkle && (
          <motion.span
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-2 -top-0.5 h-2 w-2 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
          />
        )}
      </div>
    </div>
  );
}

export default function SnowCapDemo() {
  const [depth, setDepth] = useState<'sm' | 'md' | 'lg'>('md');
  const [sparkle, setSparkle] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 p-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(['sm', 'md', 'lg'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDepth(d)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold uppercase transition-colors',
              depth === d
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border/80 bg-card text-muted-foreground hover:text-foreground'
            )}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSparkle((s) => !s)}
          className={cn(
            'inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
            sparkle
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border/80 bg-card text-muted-foreground'
          )}
        >
          <Sparkles className="h-3 w-3" />
          Sparkle
        </button>
      </div>

      {/* Preview targets */}
      <div className="flex flex-wrap items-center justify-center gap-5 pt-2">
        <SnowCap depth={depth} sparkle={sparkle}>
          <button
            type="button"
            className="cursor-pointer rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95"
          >
            Get Started
          </button>
        </SnowCap>

        <SnowCap depth={depth} sparkle={sparkle}>
          <span className="inline-flex items-center rounded-full border border-border/80 bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-xs">
            Winter Edition
          </span>
        </SnowCap>
      </div>

      <SnowCap depth={depth} sparkle={sparkle} className="w-full">
        <div className="w-full rounded-2xl border border-border/80 bg-card/90 p-4 shadow-sm">
          <p className="text-sm font-semibold text-foreground">Drop-in SnowCap Wrapper</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Wrap any button, badge, or card to add a seasonal snow drift on its top edge.
          </p>
        </div>
      </SnowCap>
    </div>
  );
}
