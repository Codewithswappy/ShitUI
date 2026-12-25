'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  SPONSOR_LINK,
  getSponsorUrl,
  PRICING_TIERS,
  getTierPaymentUrl,
  type PricingTier,
  type BillingCycle,
  type TierPaymentUrls,
} from './sponsors-data';
export { PRICING_TIERS, type PricingTier, type BillingCycle };
import { IconCheck } from '@tabler/icons-react';
import { useCurrency } from '@/lib/currency';
import { CurrencySelector } from '@/app/shared/CurrencySelector';
import { cn } from '@/lib/utils';

// ============================================================================
// CUSTOM VECTOR ICONS (Light Brand Color Fill + Crisp Brand Blue Stroke)
// All 3 icons share the exact same palette, stroke style, and scale with NO background/shadow
// ============================================================================

// 1. Feather Icon (Streamline Plump Feather)
export function FeatherIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-9 h-9 sm:w-10 sm:h-10 shrink-0 opacity-60', className)}
    >
      {/* Light Brand Color Fill Body */}
      <path
        d="M28.68 36.48c-7.364 4.322 -14.976 4.651 -23.18 4.02L7 36.001c0 -11.868 6.265 -22.273 15.668 -28.088a0.978 0.978 0 0 1 1.308 0.27L26 11c0.348 -1.858 2 -5.75 2 -5.75A32.918 32.918 0 0 1 40.001 3c1.072 0 2.132 0.051 3.178 0.151a1.852 1.852 0 0 1 1.67 1.67c0.1 1.046 0.151 2.106 0.151 3.178 0 9.282 -3.832 17.668 -10 23.665 0 0 -6.697 1.336 -10 1.336l3.598 1.789c0.69 0.343 0.746 1.301 0.081 1.691Z"
        className="fill-[#93c5fd] dark:fill-[#3074fe]/40"
      />
      {/* Brand Blue Stroke Outline */}
      <path
        d="M11.999 41a32.849 32.849 0 0 0 16.68 -4.52c0.665 -0.39 0.61 -1.348 -0.081 -1.691L25 33c3.303 0 10 -1.337 10 -1.337 7.147 -6.948 10.78 -16.97 9.848 -26.842a1.85 1.85 0 0 0 -1.67 -1.67A33.202 33.202 0 0 0 28 5.25S26.348 9.142 26 11l-2.024 -2.817a0.981 0.981 0 0 0 -1.309 -0.271C13.264 13.687 7 23.36 7 36.5"
        stroke="#3074fe"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Central Quill Stem */}
      <path
        d="M3 45c5 -14.5 21 -27 34 -34"
        stroke="#3074fe"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 2. Module Cube Icon (Core Tier - Streamline Sharp Module Cube)
export function CoreModuleCubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-9 h-9 sm:w-10 sm:h-10 shrink-0 opacity-60', className)}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 9.19462 1.76178 5.18836 12 1l10.2382 4.18836L12 9.19462Zm0.75 1.31728L23 6.50103V18.5l-10.25 4.1932V10.5119Zm-1.5 0L1 6.50103V18.5l10.25 4.1932V10.5119Z"
        className="fill-[#93c5fd] dark:fill-[#3074fe]/40"
        stroke="#3074fe"
        strokeWidth="0.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 3. Crown Icon (Max Tier)
export function CrownIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-9 h-9 sm:w-10 sm:h-10 shrink-0 opacity-60', className)}
    >
      {/* 4-Point Sparkle Diamond Star */}
      <path
        d="M 24 3.5 Q 24 7.5 28 7.5 Q 24 7.5 24 11.5 Q 24 7.5 20 7.5 Q 24 7.5 24 3.5 Z"
        className="fill-[#93c5fd] dark:fill-[#3074fe]/40"
        stroke="#3074fe"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Royal Crown Body with Fill & Stroke */}
      <path
        d="M 6.5 17.5 C 7.5 25.5 12 37 24 37 C 36 37 40.5 25.5 41.5 17.5 C 41.8 16 40 15.2 38.8 16.5 C 35.5 20.5 32.2 21.8 29.2 19.5 C 27 17.8 26 13.5 24 13.5 C 22 13.5 21 17.8 18.8 19.5 C 15.8 21.8 12.5 20.5 9.2 16.5 C 8 15.2 6.2 16 6.5 17.5 Z"
        className="fill-[#93c5fd] dark:fill-[#3074fe]/40"
        stroke="#3074fe"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crown Base Bar with Fill & Stroke */}
      <rect
        x="8.5"
        y="41"
        width="31"
        height="3.5"
        rx="1.75"
        className="fill-[#93c5fd] dark:fill-[#3074fe]/40"
        stroke="#3074fe"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ============================================================================
// BILLING CYCLE TOGGLE (MONTHLY VS. YEARLY WITH 20% OFF BADGE)
// ============================================================================
export function BillingCycleToggle({
  cycle,
  onChange,
  className,
}: {
  cycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 p-0.5 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-black/5 dark:border-white/5 select-none h-7',
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange('monthly')}
        className={cn(
          'rounded-full px-2.5 sm:px-3 py-0.5 text-[11px] font-medium transition-all outline-none cursor-pointer h-[22px] flex items-center',
          cycle === 'monthly'
            ? 'bg-white dark:bg-neutral-800 text-foreground shadow-xs shadow-black/5 dark:shadow-white/10 ring-1 ring-black/5 dark:ring-1 dark:ring-white/10'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Monthly
      </button>
      <button
        type="button"
        onClick={() => onChange('yearly')}
        className={cn(
          'flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-0.5 text-[11px] font-medium transition-all outline-none cursor-pointer h-[22px]',
          cycle === 'yearly'
            ? 'bg-white dark:bg-neutral-800 text-foreground shadow-xs shadow-black/5 dark:shadow-white/10 ring-1 ring-black/5 dark:ring-1 dark:ring-white/10'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        <span>Yearly</span>
        <span className="rounded-full bg-primary px-1.5 py-1 font-mono text-[8px] font-medium text-white shadow-pill-glow leading-none">
          20% OFF
        </span>
      </button>
    </div>
  );
}

export function PricingCard({
  tier,
  cycle = 'monthly',
  currencyState,
  paymentUrls,
  className,
}: {
  tier: PricingTier;
  cycle?: BillingCycle;
  currencyState?: ReturnType<typeof useCurrency>;
  paymentUrls?: TierPaymentUrls;
  className?: string;
}) {
  const fallbackCurrency = useCurrency();
  const currency = currencyState || fallbackCurrency;

  const baseUsd = cycle === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice;
  const priceObj = currency.convert(baseUsd);
  const totalObj = currency.convert(tier.yearlyTotal);
  const savingsObj = currency.convert(tier.yearlySavings);

  const paymentUrl =
    paymentUrls?.[tier.id]?.[cycle] ||
    getTierPaymentUrl(tier.id, cycle) ||
    (cycle === 'yearly' ? tier.yearlyPaymentUrl : tier.monthlyPaymentUrl) ||
    getSponsorUrl(SPONSOR_LINK);

  return (
    <div
      id={`pricing-${tier.id}`}
      className={cn(
        'group relative flex flex-col justify-between rounded-[24px] p-5 sm:p-5.5 select-none min-h-[420px] scroll-mt-24',
        // Exact sponsor card styling & soft tactile inset glow:
        'bg-neutral-100 dark:bg-neutral-800',
        'shadow-[inset_0_1px_2px_rgba(255,255,255,0.75),inset_0_0_18px_rgba(255,255,255,0.35)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),inset_0_0_22px_rgba(255,255,255,0.05)]',
        'border border-black/5 dark:border-white/5',
        'transition-all duration-300 hover:scale-[1.015]',
        tier.featured && 'ring-1 ring-blue-500/40 dark:ring-blue-400/40',
        className
      )}
    >
      {/* Tilted Sticker on the Top-Left Corner for Most Popular */}
      {tier.featured && (
        <div className="absolute -top-3 -left-2.5 sm:-left-3.5 -rotate-6 z-20 pointer-events-none select-none">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-none bg-[#3074fe] text-white text-[10px] font-semibold font-mono tracking-wider uppercase shadow-pill-glow">
            Most Popular
          </span>
        </div>
      )}

      {/* Top Area: Header with Title & Tagline on Left, Clean Icon (NO background/shadow) on Right */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 pr-1">
            <h3 className="text-base sm:text-lg font-medium text-foreground tracking-tight leading-snug">
              {tier.name}
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
              {tier.tagline}
            </p>
          </div>

          {/* Clean Icon directly on card: Zero background box, zero shadow */}
          <div className="shrink-0 pt-0.5 select-none">
            {tier.id === 'lite' && <FeatherIcon />}
            {tier.id === 'core' && <CoreModuleCubeIcon />}
            {tier.id === 'max' && <CrownIcon />}
          </div>
        </div>

        {/* Dynamic Price Area (Localized Currency + Estimated USD) */}
        <div className="my-3 pb-3 border-b border-black/[0.06] dark:border-white/[0.06]">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-medium tracking-tight text-foreground leading-none">
              {priceObj.formatted}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              /month
            </span>
            {!priceObj.isUsd && (
              <span className="text-[11px] text-muted-foreground font-mono ml-1 opacity-80">
                (~${baseUsd})
              </span>
            )}
          </div>

          {cycle === 'yearly' ? (
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground font-mono">
              <span>Billed annually ({totalObj.formatted}/yr)</span>
              <span>·</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                Save {savingsObj.formatted}
              </span>
            </div>
          ) : (
            <div className="mt-1 text-[11px] text-muted-foreground font-mono">
              Billed monthly
            </div>
          )}
        </div>

        {/* Feature Checklist */}
        <ul className="space-y-2 mb-6">
          {tier.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <IconCheck
                className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                stroke={2.5}
              />
              <span className="text-neutral-700 dark:text-neutral-200">
                {feature}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom CTA Button: Black for Lite & Max, Brand Blue with shadow-pill-glow for Core */}
      <a
        href={paymentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide text-center transition-all duration-200 active:scale-98',
          tier.buttonVariant === 'primary'
            ? 'bg-primary text-primary-foreground shadow-pill-glow hover:opacity-95'
            : 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-pill-glow'
        )}
      >
        {tier.ctaText}
      </a>
    </div>
  );
}

export function SponsorPricing({ paymentUrls }: { paymentUrls?: TierPaymentUrls }) {
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const currency = useCurrency();

  return (
    <section id="pricing" className="w-full mt-16 sm:mt-24 mb-12 scroll-mt-20">
      {/* Section Header */}
      <div className="mb-6 text-center max-w-xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground leading-snug">
          Sponsorship Tiers
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
          Put your brand in front of thousands of active front-end builders and support independent open-source craft.
        </p>
      </div>

      {/* Monthly vs. Yearly Toggle & Currency Selector */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        <BillingCycleToggle cycle={cycle} onChange={setCycle} />
        <CurrencySelector
          currencyCode={currency.currencyCode}
          onChange={currency.changeCurrency}
        />
      </div>

      {/* Centered, Restrained Container for Less Width & More Height (Proper Portrait Cards) */}
      <div className="mx-auto max-w-[880px]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRICING_TIERS.map((tier) => (
            <PricingCard
              key={tier.id}
              tier={tier}
              cycle={cycle}
              currencyState={currency}
              paymentUrls={paymentUrls}
            />
          ))}
        </div>

        {/* Short Micro-Copy: Billing, Dodo MoR & Policy */}
        <div className="mt-8 text-center text-xs text-muted-foreground/85 max-w-xl mx-auto leading-relaxed px-4">
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
            <span>
              Billed {cycle === 'monthly' ? 'monthly' : 'annually'} in USD until you cancel.
            </span>
            <span>Payments by</span>
            <a
              href="https://dodopayments.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary transition-colors underline-offset-2 hover:underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://app.dodopayments.com/favicon.ico"
                alt="Dodo Payments"
                className="w-3.5 h-3.5 shrink-0 rounded-xs inline-block"
              />
              <span>Dodo Payments</span>
            </a>
            <span>(our merchant of record).</span>
            <Link
              href="/terms#cancellation-and-refund-policy"
              className="text-primary hover:underline font-medium"
            >
              Cancellation and refunds
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default SponsorPricing;
