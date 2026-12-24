'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface DeckCardItem {
  id: string;
  title: string;
  subtitle: string;
  cardClass: string;
  iconBgClass: string;
  dotClass: string;
  icon: React.ReactNode;
}

const NOISE_SVG =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")";

function DuoBoltIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        d="M13.5 2L4.5 13.5H11.5L10.5 22L19.5 10.5H12.5L13.5 2Z"
        className="fill-sky-500/25 stroke-sky-600 dark:stroke-sky-400"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DuoSyncIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" className="fill-violet-500/20" />
      <path
        d="M17 8.5A6 6 0 0 0 6.5 10M7 15.5A6 6 0 0 0 17.5 14"
        className="stroke-violet-600 dark:stroke-violet-400"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M17 5.5V8.5H14M7 18.5V15.5H10"
        className="stroke-violet-600 dark:stroke-violet-400"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DuoShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        d="M12 2.5L4.5 5.5V11.5C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.5V5.5L12 2.5Z"
        className="fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.2L11.2 14.2L15.2 10"
        className="stroke-emerald-600 dark:stroke-emerald-400"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DuoBookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        d="M6.5 4.5C6.5 3.67 7.17 3 8 3H16C16.83 3 17.5 3.67 17.5 4.5V20.5L12 16.8L6.5 20.5V4.5Z"
        className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DEFAULT_CARDS: DeckCardItem[] = [
  {
    id: '1',
    title: 'Keyboard-First Flow',
    subtitle: 'Navigate every action with arrow keys or quick shortcuts without leaving home row.',
    cardClass: 'bg-[#EEF6FF] border-sky-200/80 dark:bg-[#172334] dark:border-sky-800/60',
    iconBgClass: 'bg-sky-500/15',
    dotClass: 'bg-sky-300',
    icon: <DuoBoltIcon />,
  },
  {
    id: '2',
    title: 'Instant Team Sync',
    subtitle: 'Updates appear across every open workspace in real time with zero manual refresh.',
    cardClass: 'bg-[#F4F0FF] border-violet-200/80 dark:bg-[#1E1933] dark:border-violet-800/60',
    iconBgClass: 'bg-violet-500/15',
    dotClass: 'bg-violet-300',
    icon: <DuoSyncIcon />,
  },
  {
    id: '3',
    title: 'Private by Default',
    subtitle: 'End-to-end encrypted local drafts keep sensitive notes protected on your device.',
    cardClass: 'bg-[#ECFBF3] border-emerald-200/80 dark:bg-[#142920] dark:border-emerald-800/60',
    iconBgClass: 'bg-emerald-500/15',
    dotClass: 'bg-emerald-300',
    icon: <DuoShieldIcon />,
  },
  {
    id: '4',
    title: 'Save & Resume Anytime',
    subtitle: 'Bookmark your progress and pick up right where you left off across any screen.',
    cardClass: 'bg-[#FFF5EA] border-amber-200/80 dark:bg-[#2A1E12] dark:border-amber-800/60',
    iconBgClass: 'bg-amber-500/15',
    dotClass: 'bg-amber-300',
    icon: <DuoBookmarkIcon />,
  },
];

export interface StackedCardDeckProps {
  cards?: DeckCardItem[];
  className?: string;
}

export function StackedCardDeck({
  cards = DEFAULT_CARDS,
  className,
}: StackedCardDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFanned, setIsFanned] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const total = cards.length;

  const step = useCallback(
    (delta: 1 | -1) => {
      if (total <= 1) return;
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  const orderedCards = cards.map((_, offset) => {
    const index = (activeIndex + offset) % total;
    return { card: cards[index], index, offset };
  });

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Feature card deck"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex w-full max-w-[320px] flex-col items-center rounded-3xl select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-4',
        className
      )}
    >
      {/* Compact Card Stack */}
      <div
        onMouseEnter={() => setIsFanned(true)}
        onMouseLeave={() => setIsFanned(false)}
        className="relative h-[156px] w-full"
      >
        <AnimatePresence initial={false}>
          {orderedCards.map(({ card, index, offset }) => {
            const isTop = offset === 0;
            const y = isFanned ? offset * 10 : offset * 7;
            const scale = 1 - offset * 0.045;
            const rotate = prefersReducedMotion
              ? 0
              : isFanned
                ? (offset - 1) * 1.6
                : offset === 0
                  ? 0
                  : offset % 2 === 1
                    ? -offset * 1.1
                    : offset * 1.1;

            return (
              <motion.article
                key={card.id}
                aria-hidden={!isTop}
                style={{ zIndex: total - offset, originX: 0.5, originY: 0.85 }}
                initial={prefersReducedMotion ? false : { scale: 0.94, y: 18, opacity: 0 }}
                animate={{
                  y,
                  scale,
                  rotate,
                  opacity: 1,
                }}
                exit={prefersReducedMotion ? { opacity: 0 } : { x: 180, opacity: 0, rotate: 10 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : { type: 'spring', stiffness: 360, damping: 28 }
                }
                drag={isTop && !prefersReducedMotion ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 65 || Math.abs(info.velocity.x) > 320) {
                    step(info.offset.x < 0 ? 1 : -1);
                  }
                }}
                onClick={() => {
                  if (isTop) step(1);
                }}
                whileDrag={{ scale: 1.02 }}
                className={cn(
                  'absolute inset-x-0 top-0 h-[126px] overflow-hidden rounded-2xl border p-4',
                  'shadow-[0_4px_14px_-4px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9),inset_0_-3px_8px_rgba(15,23,42,0.06)]',
                  'dark:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08),inset_0_-3px_10px_rgba(0,0,0,0.35)]',
                  card.cardClass,
                  isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                )}
              >
                {/* Rough tactile paper noise overlay */}
                <div
                  aria-hidden="true"
                  style={{ backgroundImage: NOISE_SVG }}
                  className="pointer-events-none absolute inset-0 opacity-[0.075] mix-blend-multiply dark:opacity-[0.1] dark:mix-blend-soft-light"
                />

                <div
                  className={cn(
                    'relative z-10 flex h-full flex-col justify-between gap-2.5 transition-opacity duration-200',
                    isTop ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                          card.iconBgClass
                        )}
                      >
                        {card.icon}
                      </span>
                      <h3 className="truncate text-sm font-semibold tracking-tight text-foreground">
                        {card.title}
                      </h3>
                    </div>

                    <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground/80">
                      {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {card.subtitle}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Screen-reader live announcement */}
      <p className="sr-only" aria-live="polite">
        Card {activeIndex + 1} of {total}: {cards[activeIndex]?.title}
      </p>

      {/* Clean Frameless Controls */}
      <div className="mt-2 flex items-center gap-2.5">
        <motion.button
          type="button"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          onClick={() => step(-1)}
          aria-label="Previous card"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border/75 bg-background/90 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.7)] transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
        </motion.button>

        <div className="flex items-center gap-0.5" role="tablist" aria-label="Select card">
          {cards.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Card ${idx + 1}: ${card.title}`}
                onClick={() => setActiveIndex(idx)}
                className="group relative flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <motion.span
                  initial={false}
                  animate={{
                    width: isActive ? 20 : 6,
                    opacity: isActive ? 1 : 0.4,
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.1 }
                      : { type: 'spring', stiffness: 340, damping: 26 }
                  }
                  className={cn(
                    'block h-1.5 rounded-full transition-opacity duration-200 group-hover:opacity-80',
                    card.dotClass
                  )}
                />
              </button>
            );
          })}
        </div>

        <motion.button
          type="button"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          onClick={() => step(1)}
          aria-label="Next card"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border/75 bg-background/90 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.7)] transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          <ArrowRight className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
        </motion.button>
      </div>
    </div>
  );
}

export default function StackedCardDeckDemo() {
  return (
    <div className="flex w-full items-center justify-center p-4">
      <StackedCardDeck />
    </div>
  );
}
