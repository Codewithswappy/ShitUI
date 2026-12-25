'use client';

import React, { useState, useMemo, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { cn } from '@/lib/utils';
import { IconCheck, IconArrowRight } from '@tabler/icons-react';

export interface PricingTier {
  id: string;
  name: string;
  minUsers: number;
  basePrice: number;
  perThousandPrice: number;
  features: string[];
}

export interface PricingSliderProps {
  tiers?: PricingTier[];
  minValue?: number;
  maxValue?: number;
  step?: number;
  defaultValue?: number;
  defaultBilling?: 'monthly' | 'annual';
  annualDiscount?: number;
  metricLabel?: string;
  currency?: string;
  onSelectPlan?: (payload: {
    tier: PricingTier;
    users: number;
    billing: 'monthly' | 'annual';
    price: number;
  }) => void;
  className?: string;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    minUsers: 0,
    basePrice: 19,
    perThousandPrice: 0.8,
    features: ['Up to 3 team seats', 'Community support', '7-day analytics retention'],
  },
  {
    id: 'growth',
    name: 'Growth',
    minUsers: 50000,
    basePrice: 49,
    perThousandPrice: 0.65,
    features: ['Unlimited team seats', 'Priority email support', '90-day analytics retention'],
  },
  {
    id: 'scale',
    name: 'Scale',
    minUsers: 200000,
    basePrice: 129,
    perThousandPrice: 0.5,
    features: ['Dedicated SLA & SSO', '24/7 Slack channel', 'Unlimited retention'],
  },
];

export function PricingSlider({
  tiers = DEFAULT_TIERS,
  minValue = 10000,
  maxValue = 500000,
  step = 10000,
  defaultValue = 50000,
  defaultBilling = 'annual',
  annualDiscount = 0.2,
  metricLabel = 'Monthly active users',
  currency = 'USD',
  onSelectPlan,
  className,
}: PricingSliderProps) {
  const [users, setUsers] = useState(defaultValue);
  const [billing, setBilling] = useState<'monthly' | 'annual'>(defaultBilling);
  const id = useId();
  const prefersReducedMotion = useReducedMotion();

  const activeTier = useMemo(() => {
    const sorted = [...tiers].sort((a, b) => b.minUsers - a.minUsers);
    return sorted.find((t) => users >= t.minUsers) || tiers[0];
  }, [tiers, users]);

  const computedPrice = useMemo(() => {
    const extraThousands = Math.max(0, (users - minValue) / 1000);
    const monthly = Math.round(activeTier.basePrice + extraThousands * activeTier.perThousandPrice);
    if (billing === 'annual') {
      return Math.round(monthly * (1 - annualDiscount));
    }
    return monthly;
  }, [activeTier, annualDiscount, billing, minValue, users]);

  const progressPercent = ((users - minValue) / (maxValue - minValue)) * 100;

  return (
    <section
      aria-label="Interactive pricing calculator"
      className={cn(
        'w-full max-w-[380px] rounded-2xl border border-neutral-200 bg-white p-5 select-none dark:border-neutral-800 dark:bg-neutral-900',
        'shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.06)]',
        'shadow-xl shadow-black/[0.03] dark:shadow-black/30',
        className
      )}
    >
      {/* Header: Tier Badge + Billing Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeTier.id}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center rounded-full border border-neutral-300/80 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-800 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
            >
              {activeTier.name}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Monthly / Annual Sliding Toggle */}
        <div
          role="radiogroup"
          aria-label="Billing frequency"
          className="relative inline-flex items-center rounded-full border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-800 dark:bg-neutral-800/80"
        >
          {(['monthly', 'annual'] as const).map((mode) => {
            const isActive = billing === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setBilling(mode)}
                className={cn(
                  'relative z-10 min-h-[28px] cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors',
                  'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:focus-visible:ring-white',
                  isActive
                    ? 'text-neutral-900 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : `billing-pill-${id}`}
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-xs dark:bg-neutral-700"
                  />
                )}
                {mode === 'annual' ? (
                  <span className="flex items-center gap-1">
                    Annual
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0 text-[9.5px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300">
                      -{Math.round(annualDiscount * 100)}%
                    </span>
                  </span>
                ) : (
                  'Monthly'
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Display with NumberFlow */}
      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">
          <NumberFlow
            value={computedPrice}
            format={{ style: 'currency', currency, maximumFractionDigits: 0 }}
            transformTiming={{
              duration: prefersReducedMotion ? 0 : 380,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </span>
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">/ month</span>
      </div>

      {/* Slider Section */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <label
            htmlFor={`${id}-slider`}
            className="font-medium text-neutral-700 dark:text-neutral-300"
          >
            {metricLabel}
          </label>
          <span className="font-mono text-xs font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">
            <NumberFlow
              value={users}
              transformTiming={{
                duration: prefersReducedMotion ? 0 : 240,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </span>
        </div>

        <div className="relative flex h-7 items-center">
          {/* Native Accessible Input Overlay (peer for focus-visible) */}
          <input
            id={`${id}-slider`}
            type="range"
            min={minValue}
            max={maxValue}
            step={step}
            value={users}
            aria-valuemin={minValue}
            aria-valuemax={maxValue}
            aria-valuenow={users}
            aria-valuetext={`${users.toLocaleString()} ${metricLabel.toLowerCase()}, ${computedPrice} ${currency} per month`}
            onChange={(e) => setUsers(Number(e.target.value))}
            className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          />

          {/* Track */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full rounded-full bg-neutral-900 transition-[width] duration-75 dark:bg-white"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Custom Thumb with accessible focus-visible ring */}
          <div
            aria-hidden="true"
            style={{ left: `calc(${progressPercent}% - 10px)` }}
            className={cn(
              'pointer-events-none absolute h-5 w-5 rounded-full border border-neutral-400 bg-white shadow-sm transition-shadow',
              'dark:border-neutral-500 dark:bg-neutral-950',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-900 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-white dark:peer-focus-visible:ring-offset-neutral-900'
            )}
          >
            <div className="absolute inset-[4px] rounded-full bg-neutral-900 dark:bg-white" />
          </div>
        </div>

        <div className="mt-1 flex justify-between font-mono text-[10.5px] text-neutral-600 dark:text-neutral-400">
          <span>{(minValue / 1000).toFixed(0)}k</span>
          <span>{(maxValue / 1000).toFixed(0)}k</span>
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 h-px w-full bg-neutral-200/70 dark:bg-neutral-800" />

      {/* Dynamic Tier Features */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={activeTier.id}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -4 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2"
        >
          {activeTier.features.map((feat) => (
            <li
              key={feat}
              className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300"
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200"
              >
                <IconCheck className="h-2.5 w-2.5 stroke-[2.6]" />
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>

      {/* Action Button */}
      <motion.button
        type="button"
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        onClick={() =>
          onSelectPlan?.({
            tier: activeTier,
            users,
            billing,
            price: computedPrice,
          })
        }
        className={cn(
          'mt-5 flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-neutral-900 text-xs font-medium text-white transition-colors hover:bg-neutral-800',
          'dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200',
          'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900'
        )}
      >
        <span>Continue with {activeTier.name}</span>
        <IconArrowRight className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
      </motion.button>
    </section>
  );
}

export default function PricingSliderDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6">
      <PricingSlider />
    </div>
  );
}
