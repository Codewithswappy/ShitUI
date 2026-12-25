'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export interface OdometerNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function OdometerNumber({
  value,
  prefix = '',
  suffix = '',
  className,
}: OdometerNumberProps) {
  const chars = String(Math.max(0, Math.round(value))).split('');

  return (
    <span className={cn('inline-flex items-baseline font-bold tabular-nums tracking-tight', className)}>
      {prefix && <span>{prefix}</span>}
      <span className="inline-flex overflow-hidden leading-none">
        <AnimatePresence mode="popLayout" initial={false}>
          {chars.map((char, idx) => {
            const digitIndex = DIGITS.indexOf(char);
            if (digitIndex === -1) {
              return <span key={`sym-${idx}`}>{char}</span>;
            }
            return (
              <span
                key={`pos-${chars.length - idx}`}
                className="relative inline-block h-[1em] w-[0.64em] overflow-hidden"
              >
                <motion.span
                  initial={false}
                  animate={{ y: `-${digitIndex * 10}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26, mass: 0.9 }}
                  className="flex flex-col items-center"
                  style={{ height: '1000%' }}
                >
                  {DIGITS.map((d) => (
                    <span key={d} className="flex h-[10%] items-center justify-center leading-none">
                      {d}
                    </span>
                  ))}
                </motion.span>
              </span>
            );
          })}
        </AnimatePresence>
      </span>
      {suffix && <span className="ml-1 text-xs font-medium text-muted-foreground">{suffix}</span>}
    </span>
  );
}

interface PlanTier {
  id: string;
  name: string;
  monthly: number;
  yearly: number;
  badge?: string;
  features: string[];
}

const PLANS: PlanTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthly: 12,
    yearly: 9,
    features: ['All core components', 'MIT license', 'Dark & light tokens'],
  },
  {
    id: 'pro',
    name: 'Pro Studio',
    monthly: 29,
    yearly: 19,
    badge: 'Popular',
    features: ['Unlimited projects', 'Figma UI kit', 'Priority updates'],
  },
];

export function PlanSwitch({ className }: { className?: string }) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <div className={cn('w-full max-w-lg', className)}>
      {/* Tactile Sliding Pill Toggle */}
      <div className="mb-5 flex justify-center">
        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="relative inline-flex items-center rounded-full border border-border/80 bg-muted/60 p-1"
        >
          {(['monthly', 'yearly'] as const).map((mode) => {
            const active = billing === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setBilling(mode)}
                className={cn(
                  'relative z-10 flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="plan-switch-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-background shadow-sm"
                  />
                )}
                <span>{mode}</span>
                {mode === 'yearly' && (
                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    -30%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Plan Cards with Rolling Odometer Numbers */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const price = billing === 'monthly' ? plan.monthly : plan.yearly;
          const isPro = plan.id === 'pro';
          return (
            <div
              key={plan.id}
              className={cn(
                'rounded-3xl border p-5 transition-colors',
                isPro
                  ? 'border-primary/40 bg-card shadow-sm'
                  : 'border-border/80 bg-card/70'
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">{plan.name}</h3>
                {plan.badge && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {plan.badge}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline">
                <OdometerNumber
                  value={price}
                  prefix="$"
                  suffix="/mo"
                  className="text-3xl text-foreground"
                />
              </div>

              <ul className="mt-4 space-y-2">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PlanSwitchDemo() {
  return (
    <div className="flex w-full items-center justify-center p-4">
      <PlanSwitch />
    </div>
  );
}
