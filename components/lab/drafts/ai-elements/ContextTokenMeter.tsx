'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface LanguageModelUsage {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  reasoningTokens?: number;
  cachedInputTokens?: number;
}

/**
 * Formats token counts compactly (e.g., 48200 -> "48.2K", 1000000 -> "1M").
 */
export function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) {
    const m = tokens / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (tokens >= 1_000) {
    const k = tokens / 1_000;
    return `${k >= 100 || Number.isInteger(k) ? Math.round(k) : k.toFixed(1)}K`;
  }
  return tokens.toLocaleString();
}

/**
 * Smooth per-character morphing text for numbers and counts (e.g. "38%", "48.2K").
 * Unchanged characters stay still; changed digits blur-slide smoothly into place.
 */
function MorphText({ value, className }: { value: string; className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  const chars = value.split('');

  if (prefersReducedMotion) {
    return <span className={cn('tabular-nums', className)}>{value}</span>;
  }

  return (
    <span className={cn('inline-flex items-baseline tabular-nums', className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, idx) => (
          <span key={idx} className="relative inline-flex overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={ch}
                initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -5, filter: 'blur(2px)' }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="inline-block"
              >
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    </span>
  );
}

interface ContextState {
  usedTokens: number;
  maxTokens: number;
  percent: number;
  usage?: LanguageModelUsage;
  modelId?: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
  triggerId: string;
  cardId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

const ContextCtx = createContext<ContextState | null>(null);

export function useContextMeter() {
  const ctx = useContext(ContextCtx);
  if (!ctx) throw new Error('Context parts must be used inside <Context>');
  return ctx;
}

export interface ContextProps {
  usedTokens?: number;
  maxTokens: number;
  usage?: LanguageModelUsage;
  modelId?: string;
  delay?: number;
  closeDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * Root HoverCard + state provider for model context window usage.
 * Reads either explicit `usedTokens` or AI SDK `usage` (`inputTokens + outputTokens`).
 */
export function Context({
  usedTokens: explicitUsed,
  maxTokens,
  usage,
  modelId,
  delay = 60,
  closeDelay = 120,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: ContextProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isTouchRef = useRef(false);
  const baseId = useId();

  const open = controlledOpen ?? internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const cancelTimers = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const scheduleOpen = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (open) return;
    openTimerRef.current = setTimeout(() => setOpen(true), delay);
  }, [delay, open, setOpen]);

  const scheduleClose = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay, setOpen]);

  useEffect(() => () => cancelTimers(), [cancelTimers]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!rootRef.current?.contains(target) && !cardRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  const computedUsed =
    explicitUsed ?? usage?.totalTokens ?? (usage?.inputTokens ?? 0) + (usage?.outputTokens ?? 0);
  const safeMax = Math.max(1, maxTokens);
  const percent = Math.min(100, Math.max(0, Math.round((computedUsed / safeMax) * 100)));

  return (
    <ContextCtx.Provider
      value={{
        usedTokens: computedUsed,
        maxTokens: safeMax,
        percent,
        usage,
        modelId,
        open,
        setOpen,
        scheduleOpen,
        scheduleClose,
        cancelTimers,
        triggerId: `${baseId}-trigger`,
        cardId: `${baseId}-card`,
        triggerRef,
        cardRef,
      }}
    >
      <div
        ref={rootRef}
        onPointerDown={(e) => {
          isTouchRef.current = e.pointerType === 'touch';
        }}
        onMouseEnter={() => {
          if (!isTouchRef.current) scheduleOpen();
        }}
        onMouseLeave={() => {
          if (!isTouchRef.current) scheduleClose();
        }}
        className={cn('relative inline-flex', className)}
      >
        {children}
      </div>
    </ContextCtx.Provider>
  );
}

function getToneClasses(percent: number) {
  if (percent >= 90) {
    return {
      bar: 'bg-rose-500',
      stroke: 'text-rose-500',
      text: 'text-rose-600 dark:text-rose-400',
    };
  }
  if (percent >= 75) {
    return {
      bar: 'bg-amber-500',
      stroke: 'text-amber-500',
      text: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    bar: 'bg-primary',
    stroke: 'text-primary',
    text: 'text-foreground/90',
  };
}

function ContextRing({
  percent,
  size = 13,
  className,
}: {
  percent: number;
  size?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const gradId = useId();
  const r = 5.5;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const arcTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 210, damping: 26, mass: 0.8 };

  const stops =
    percent >= 90
      ? { from: '#e11d48', to: '#f9a8d4' }
      : percent >= 75
        ? { from: '#d97706', to: '#fde047' }
        : { from: '#2563eb', to: '#38bdf8' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={cn(
        'shrink-0 -rotate-90 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/ctx:scale-110',
        className
      )}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stops.from} />
          <stop offset="100%" stopColor={stops.to} />
        </linearGradient>
      </defs>
      <circle
        cx="8"
        cy="8"
        r={r}
        stroke="currentColor"
        strokeWidth="1.9"
        className="text-muted-foreground/20"
      />
      <motion.circle
        cx="8"
        cy="8"
        r={r}
        stroke={`url(#${gradId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: offset }}
        transition={arcTransition}
      />
    </svg>
  );
}

export type ContextTriggerVariant = 'outline' | 'secondary' | 'ghost' | 'ring';

export interface ContextTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ContextTriggerVariant;
  size?: 'sm' | 'default';
}

const TRIGGER_VARIANTS: Record<ContextTriggerVariant, string> = {
  outline:
    'border-[0.5px] border-border/80 bg-background text-foreground/90 hover:border-border hover:bg-muted/65 hover:text-foreground',
  secondary:
    'border-[0.5px] border-transparent bg-foreground/[0.06] text-foreground/90 hover:bg-foreground/[0.1] dark:bg-foreground/[0.08] dark:hover:bg-foreground/[0.14]',
  ghost:
    'border-[0.5px] border-transparent bg-transparent text-foreground/80 hover:bg-foreground/[0.055] hover:text-foreground',
  ring: 'border-[0.5px] border-border/75 bg-background px-2 text-foreground/90 hover:bg-muted/65',
};

/**
 * Compact trigger button displaying percent used + animated circular ring.
 * Supports desktop hover, keyboard focus, and touch tap.
 */
export function ContextTrigger({
  variant = 'outline',
  size = 'sm',
  children,
  className,
  ...props
}: ContextTriggerProps) {
  const { percent, open, setOpen, scheduleOpen, scheduleClose, triggerId, cardId, triggerRef } =
    useContextMeter();
  const tone = getToneClasses(percent);

  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      aria-expanded={open}
      aria-controls={open ? cardId : undefined}
      aria-label={props['aria-label'] ?? `${percent}% context window used`}
      onFocus={(e) => {
        props.onFocus?.(e);
        if (e.currentTarget.matches(':focus-visible')) scheduleOpen();
      }}
      onBlur={(e) => {
        props.onBlur?.(e);
        scheduleClose();
      }}
      onClick={(e) => {
        props.onClick?.(e);
        setOpen(!open);
      }}
      className={cn(
        'group/ctx focus-visible:ring-ring focus-visible:ring-offset-background inline-flex cursor-pointer items-center gap-1.5 rounded-full font-normal tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none active:scale-[0.96]',
        size === 'sm'
          ? 'min-h-7 px-2.5 py-0.5 text-[11px] sm:min-h-6 [@media(pointer:coarse)]:min-h-8'
          : 'min-h-8 px-3 py-1 text-xs sm:min-h-7 [@media(pointer:coarse)]:min-h-9',
        TRIGGER_VARIANTS[variant],
        open && 'bg-muted/75',
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <ContextRing percent={percent} size={variant === 'ring' ? 14 : 13} />
          {variant === 'ring' ? (
            <MorphText
              value={`${percent}%`}
              className={cn('text-[11px] font-medium transition-colors duration-200', tone.text)}
            />
          ) : (
            <span
              className={cn(
                'inline-flex items-baseline gap-1 transition-colors duration-200',
                percent >= 75 && tone.text
              )}
            >
              <MorphText value={`${percent}%`} />
              <span>context</span>
            </span>
          )}
        </>
      )}
    </button>
  );
}

export interface ContextContentProps {
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'top' | 'bottom';
  className?: string;
}

/**
 * Compact portaled HoverCard surface with automatic viewport edge flipping and crisp subtle shadow.
 */
export function ContextContent({
  children,
  align = 'start',
  side = 'bottom',
  className,
}: ContextContentProps) {
  const { open, cardId, triggerId, triggerRef, cardRef, scheduleOpen, scheduleClose } =
    useContextMeter();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    resolvedSide: 'top' | 'bottom';
    resolvedAlign: 'start' | 'end';
    ready: boolean;
  }>({
    top: 0,
    left: 0,
    resolvedSide: side,
    resolvedAlign: align,
    ready: false,
  });

  useEffect(() => setMounted(true), []);

  const updatePosition = useCallback(() => {
    const tEl = triggerRef.current;
    const cEl = cardRef.current;
    if (!tEl || !cEl) return;

    const t = tEl.getBoundingClientRect();
    const c = cEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const pad = 8;

    let resolvedSide: 'top' | 'bottom' = side;
    if (
      side === 'bottom' &&
      t.bottom + gap + c.height > vh - pad &&
      t.top - gap - c.height >= pad
    ) {
      resolvedSide = 'top';
    } else if (
      side === 'top' &&
      t.top - gap - c.height < pad &&
      t.bottom + gap + c.height <= vh - pad
    ) {
      resolvedSide = 'bottom';
    }

    const top =
      resolvedSide === 'bottom'
        ? Math.min(t.bottom + gap, vh - c.height - pad)
        : Math.max(pad, t.top - gap - c.height);

    let resolvedAlign: 'start' | 'end' = align;
    let left = align === 'start' ? t.left : t.right - c.width;
    if (align === 'start' && t.left + c.width > vw - pad && t.right - c.width >= pad) {
      resolvedAlign = 'end';
      left = t.right - c.width;
    } else if (align === 'end' && t.right - c.width < pad && t.left + c.width <= vw - pad) {
      resolvedAlign = 'start';
      left = t.left;
    }
    left = Math.max(pad, Math.min(left, vw - c.width - pad));

    setPos({ top, left, resolvedSide, resolvedAlign, ready: true });
  }, [align, side, triggerRef, cardRef]);

  useLayoutEffect(() => {
    if (!open) {
      setPos((p) => ({ ...p, ready: false }));
      return;
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  if (!mounted) return null;

  const isTop = pos.resolvedSide === 'top';

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={cardRef}
          id={cardId}
          role="region"
          aria-labelledby={triggerId}
          onMouseEnter={scheduleOpen}
          onMouseLeave={scheduleClose}
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: isTop ? 4 : -4, scale: 0.96 }
          }
          animate={{ opacity: pos.ready ? 1 : 0, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: isTop ? 2 : -2,
                  scale: 0.97,
                  transition: { duration: 0.11, ease: EASE_OUT },
                }
          }
          transition={{ duration: 0.16, ease: EASE_OUT }}
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 9999,
            transformOrigin: `${isTop ? 'bottom' : 'top'} ${
              pos.resolvedAlign === 'end' ? 'right' : 'left'
            }`,
          }}
          className={cn(
            'border-border/80 bg-popover/95 w-44 max-w-[calc(100vw-16px)] rounded-md border-[0.5px] p-2 backdrop-blur-md',
            CARD_SHADOW,
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ContextContentHeader({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { usedTokens, maxTokens, percent, usage } = useContextMeter();
  const prefersReducedMotion = useReducedMotion();
  const tone = getToneClasses(percent);

  const segments = usage
    ? [
        {
          key: 'input',
          tokens: Math.max(0, (usage.inputTokens ?? 0) - (usage.cachedInputTokens ?? 0)),
          color: 'bg-sky-500',
        },
        {
          key: 'cached',
          tokens: usage.cachedInputTokens ?? 0,
          color: 'bg-amber-500',
        },
        {
          key: 'output',
          tokens: Math.max(0, (usage.outputTokens ?? 0) - (usage.reasoningTokens ?? 0)),
          color: 'bg-emerald-500',
        },
        {
          key: 'reasoning',
          tokens: usage.reasoningTokens ?? 0,
          color: 'bg-violet-500',
        },
      ].filter((s) => s.tokens > 0)
    : [];

  return (
    <div className={cn('space-y-1.5', className)}>
      {children ?? (
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-foreground font-medium">Context</span>
          <span className="text-muted-foreground inline-flex items-baseline gap-1 tabular-nums">
            <MorphText value={formatTokenCount(usedTokens)} />
            <span>/ {formatTokenCount(maxTokens)}</span>
            <MorphText
              value={`(${percent}%)`}
              className={cn('font-medium transition-colors duration-200', tone.text)}
            />
          </span>
        </div>
      )}

      <div
        role="progressbar"
        aria-label="Context used"
        aria-valuemin={0}
        aria-valuemax={maxTokens}
        aria-valuenow={usedTokens}
        className="bg-muted flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full"
      >
        {segments.length > 0 ? (
          segments.map((seg) => {
            const segPct = Math.max(0, Math.min(100, (seg.tokens / maxTokens) * 100));
            return (
              <motion.div
                key={seg.key}
                initial={false}
                animate={{ width: `${segPct}%` }}
                transition={
                  prefersReducedMotion ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT }
                }
                className={cn(
                  'h-full first:rounded-l-full last:rounded-r-full',
                  getLuminousBarColor(seg.color, 'horizontal')
                )}
              />
            );
          })
        ) : (
          <motion.div
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT }}
            className={cn(
              'h-full rounded-full transition-colors duration-200',
              getLuminousBarColor(tone.bar, 'horizontal')
            )}
          />
        )}
      </div>
    </div>
  );
}

export function ContextContentBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('border-border/55 mt-1.5 space-y-0 border-t pt-1.5', className)}>
      {children}
    </div>
  );
}

export function ContextContentFooter({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { maxTokens, usedTokens, modelId } = useContextMeter();
  const remaining = Math.max(0, maxTokens - usedTokens);

  return (
    <div
      className={cn(
        'border-border/55 text-muted-foreground mt-1.5 flex items-center justify-between gap-2 border-t pt-1 text-[10px]',
        className
      )}
    >
      {children ?? (
        <>
          <span className="truncate">{modelId ?? 'Remaining'}</span>
          <span className="inline-flex items-baseline gap-1 tabular-nums">
            <MorphText value={formatTokenCount(remaining)} />
            {modelId && <span>left</span>}
          </span>
        </>
      )}
    </div>
  );
}

function UsageRow({
  label,
  tokens,
  dotClass,
  delay = 0,
}: {
  label: string;
  tokens?: number;
  dotClass: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (tokens === undefined) return null;
  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, delay: prefersReducedMotion ? 0 : delay, ease: EASE_OUT }}
      className="group/row hover:bg-muted/60 -mx-1 flex items-center justify-between gap-2 rounded-[4px] px-1 py-[2px] text-[10.5px] transition-colors duration-120"
    >
      <span className="text-muted-foreground group-hover/row:text-foreground/85 inline-flex items-center gap-1.5 transition-colors duration-120">
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full transition-transform duration-150 group-hover/row:scale-125',
            dotClass
          )}
          aria-hidden="true"
        />
        <span>{label}</span>
      </span>
      <MorphText value={formatTokenCount(tokens)} className="text-foreground/90 font-medium" />
    </motion.div>
  );
}

export function ContextInputUsage() {
  const { usage } = useContextMeter();
  return <UsageRow label="Input" tokens={usage?.inputTokens} dotClass="bg-sky-500" delay={0.02} />;
}

export function ContextOutputUsage() {
  const { usage } = useContextMeter();
  return (
    <UsageRow label="Output" tokens={usage?.outputTokens} dotClass="bg-emerald-500" delay={0.04} />
  );
}

export function ContextReasoningUsage() {
  const { usage } = useContextMeter();
  return (
    <UsageRow
      label="Reasoning"
      tokens={usage?.reasoningTokens}
      dotClass="bg-violet-500"
      delay={0.06}
    />
  );
}

export function ContextCacheUsage() {
  const { usage } = useContextMeter();
  return (
    <UsageRow
      label="Cached"
      tokens={usage?.cachedInputTokens}
      dotClass="bg-amber-500"
      delay={0.08}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Standalone Inline Card Variant (segmented multi-color bar + hover sync)    */
/* -------------------------------------------------------------------------- */

function getLuminousBarColor(
  colorClass: string,
  direction: 'vertical' | 'horizontal' = 'vertical'
): string {
  const dir = direction === 'horizontal' ? 'bg-gradient-to-r' : 'bg-gradient-to-t';
  if (colorClass.includes('sky') || colorClass.includes('blue')) {
    return `${dir} from-blue-600 via-blue-500 to-sky-400 dark:from-blue-500 dark:via-sky-400 dark:to-cyan-300`;
  }
  if (colorClass.includes('emerald') || colorClass.includes('teal')) {
    return `${dir} from-emerald-600 via-teal-500 to-emerald-300 dark:from-teal-500 dark:via-emerald-400 dark:to-teal-200`;
  }
  if (colorClass.includes('amber') || colorClass.includes('orange')) {
    return `${dir} from-amber-600 via-amber-500 to-yellow-300 dark:from-amber-500 dark:via-amber-400 dark:to-yellow-200`;
  }
  if (colorClass.includes('rose')) {
    return `${dir} from-rose-600 via-rose-500 to-pink-300 dark:from-rose-500 dark:via-rose-400 dark:to-pink-300`;
  }
  if (colorClass.includes('violet')) {
    return `${dir} from-violet-600 via-violet-500 to-purple-300 dark:from-violet-500 dark:via-purple-400 dark:to-fuchsia-300`;
  }
  return `${dir} from-blue-600 via-blue-500 to-sky-400 dark:from-blue-500 dark:via-sky-400 dark:to-cyan-300`;
}

export interface ContextWindowProps {
  usedTokens: number;
  maxTokens: number;
  breakdown?: { label: string; tokens: number; colorClass: string }[];
  className?: string;
}

const CARD_SHADOW =
  'shadow-xs shadow-black/10';

export function ContextWindow({
  usedTokens,
  maxTokens,
  breakdown,
  className,
}: ContextWindowProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const safeMax = Math.max(1, maxTokens);
  const pct = Math.min(100, Math.max(0, Math.round((usedTokens / safeMax) * 100)));
  const tone = getToneClasses(pct);

  return (
    <div
      className={cn(
        'border-border/80 bg-card/95 w-full max-w-md rounded-xl border-[0.5px] p-3',
        CARD_SHADOW,
        className
      )}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-foreground font-medium">Context Window</span>
        <span className="text-muted-foreground inline-flex items-baseline gap-1 text-[10px] tabular-nums">
          <MorphText value={formatTokenCount(usedTokens)} />
          <span>/ {formatTokenCount(safeMax)}</span>
          <MorphText
            value={`(${pct}%)`}
            className={cn('text-[10px] font-medium transition-colors duration-200', tone.text)}
          />
        </span>
      </div>

      {(() => {
        const TOTAL_TICKS = 48;
        const tickData: { label: string | null; colorClass: string; baseHeight: number }[] =
          Array.from({ length: TOTAL_TICKS }, (_, idx) => ({
            label: null,
            colorClass: 'bg-muted-foreground/20',
            baseHeight: 0.24 + ((idx * 7) % 3) * 0.05,
          }));

        if (breakdown && breakdown.length > 0) {
          const maxCatTokens = Math.max(1, ...breakdown.map((b) => b.tokens));
          let cursor = 0;
          let accTokens = 0;
          for (const item of breakdown) {
            if (item.tokens <= 0) continue;
            accTokens += item.tokens;
            const endIdx = Math.min(TOTAL_TICKS, Math.round((accTokens / safeMax) * TOTAL_TICKS));
            const targetEnd = endIdx === cursor && cursor < TOTAL_TICKS ? cursor + 1 : endIdx;
            const catRatio = item.tokens / maxCatTokens;
            const catBase = 0.42 + catRatio * 0.5;
            const span = Math.max(1, targetEnd - cursor);
            for (let i = cursor; i < targetEnd; i++) {
              const localPos = (i - cursor) / span;
              const curve = Math.sin(localPos * Math.PI) * 0.12 + Math.sin(i * 1.6) * 0.06;
              tickData[i] = {
                label: item.label,
                colorClass: item.colorClass,
                baseHeight: Math.min(1, Math.max(0.36, catBase + curve)),
              };
            }
            cursor = targetEnd;
          }
        } else {
          const filled = Math.min(TOTAL_TICKS, Math.round((pct / 100) * TOTAL_TICKS));
          for (let i = 0; i < filled; i++) {
            const wave = 0.55 + Math.sin(i * 0.9) * 0.18 + (i / Math.max(1, filled)) * 0.22;
            tickData[i] = {
              label: 'Used',
              colorClass: tone.bar,
              baseHeight: Math.min(1, Math.max(0.4, wave)),
            };
          }
        }

        return (
          <div
            role="progressbar"
            aria-label="Context window usage"
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuenow={usedTokens}
            onMouseLeave={() => {
              setHoveredLabel(null);
              setHoveredIdx(null);
            }}
            className="flex h-11 w-full items-end gap-[2px] pt-1"
          >
            {tickData.map((tick, idx) => {
              const isFilled = tick.label !== null;
              const isActive = isFilled && hoveredLabel === tick.label;
              const isDimmed = hoveredLabel !== null && (!isFilled || hoveredLabel !== tick.label);
              const dist = hoveredIdx !== null ? Math.abs(hoveredIdx - idx) : null;
              const waveBoost = dist !== null && dist <= 3 ? (4 - dist) * 0.045 : 0;
              const targetScaleY = isActive
                ? Math.min(1.16, tick.baseHeight + 0.12)
                : Math.min(1.16, tick.baseHeight + waveBoost);

              return (
                <motion.span
                  key={idx}
                  onMouseEnter={() => {
                    setHoveredIdx(idx);
                    setHoveredLabel(tick.label);
                  }}
                  initial={false}
                  animate={
                    prefersReducedMotion
                      ? { opacity: isDimmed ? 0.28 : 1 }
                      : {
                          scaleY: targetScaleY,
                          opacity: isDimmed ? 0.28 : 1,
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          scaleY: {
                            type: 'spring',
                            stiffness: 360,
                            damping: 22,
                            mass: 0.65,
                          },
                          opacity: { duration: 0.14, ease: EASE_OUT },
                        }
                  }
                  style={{ transformOrigin: 'bottom' }}
                  className={cn(
                    'h-9 flex-1 rounded-[2px] transition-colors duration-200',
                    isFilled ? getLuminousBarColor(tick.colorClass) : 'bg-muted-foreground/20'
                  )}
                />
              );
            })}
          </div>
        );
      })()}

      {breakdown && breakdown.length > 0 && (
        <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
          {breakdown.map((item) => {
            const active = hoveredLabel === item.label;
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={active}
                onClick={() => setHoveredLabel((prev) => (prev === item.label ? null : item.label))}
                onMouseEnter={() => setHoveredLabel(item.label)}
                onMouseLeave={() => setHoveredLabel(null)}
                onFocus={() => setHoveredLabel(item.label)}
                onBlur={() => setHoveredLabel(null)}
                className={cn(
                  'focus-visible:ring-ring inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 transition-colors duration-120 focus-visible:ring-2 focus-visible:outline-none [@media(pointer:coarse)]:min-h-7',
                  active ? 'bg-muted text-foreground' : 'hover:bg-muted/60'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-transform duration-150',
                    item.colorClass,
                    active && 'scale-125'
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
                <MorphText value={formatTokenCount(item.tokens)} className="text-foreground/85" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase                                                               */
/* -------------------------------------------------------------------------- */

export default function ContextWindowDemo() {
  const [simUsed, setSimUsed] = useState(48200);
  const max = 128000;

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* 1. Interactive HoverCard Simulator */}
        <section className="space-y-2.5">
          <p className="text-muted-foreground text-[11px] font-medium">
            1. Compact Context Hover Card (Hover, Focus, or Tap)
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Context
              maxTokens={max}
              usage={{
                inputTokens: Math.round(simUsed * 0.68),
                outputTokens: Math.round(simUsed * 0.32),
                reasoningTokens: Math.round(simUsed * 0.14),
                cachedInputTokens: Math.round(simUsed * 0.22),
              }}
            >
              <ContextTrigger />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentBody>
                  <ContextInputUsage />
                  <ContextOutputUsage />
                  <ContextReasoningUsage />
                  <ContextCacheUsage />
                </ContextContentBody>
                <ContextContentFooter />
              </ContextContent>
            </Context>

            <button
              type="button"
              onClick={() => setSimUsed((v) => Math.min(max, v + 24000))}
              className="border-border/75 bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground focus-visible:ring-ring inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] px-2.5 text-[11px] transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] sm:min-h-6"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>24K</span>
            </button>
            <button
              type="button"
              onClick={() => setSimUsed(48200)}
              aria-label="Reset usage"
              className="border-border/75 bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground focus-visible:ring-ring inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] px-2 text-[11px] transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] sm:min-h-6"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* 2. Threshold States & Trigger Variants */}
        <section className="border-border/50 space-y-2.5 border-t pt-4">
          <p className="text-muted-foreground text-[11px] font-medium">
            2. Trigger Variants &amp; Thresholds (Normal, Warning 75%+, Critical 90%+)
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Context usedTokens={36000} maxTokens={128000}>
              <ContextTrigger variant="outline" />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentFooter />
              </ContextContent>
            </Context>

            <Context usedTokens={102000} maxTokens={128000}>
              <ContextTrigger variant="secondary" />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentFooter />
              </ContextContent>
            </Context>

            <Context usedTokens={120400} maxTokens={128000}>
              <ContextTrigger variant="ghost" />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentFooter />
              </ContextContent>
            </Context>

            <Context usedTokens={120400} maxTokens={128000}>
              <ContextTrigger variant="ring" />
              <ContextContent>
                <ContextContentHeader />
                <ContextContentFooter />
              </ContextContent>
            </Context>
          </div>
        </section>

        {/* 3. Inline Card Variant */}
        <section className="border-border/50 space-y-2 border-t pt-4">
          <p className="text-muted-foreground text-[11px] font-medium">
            3. Segmented Inline Card (`ContextWindow`)
          </p>
          <ContextWindow
            usedTokens={simUsed}
            maxTokens={max}
            breakdown={[
              { label: 'System', tokens: 6400, colorClass: 'bg-blue-500 dark:bg-blue-400' },
              {
                label: 'Messages',
                tokens: Math.max(0, simUsed - 18400),
                colorClass: 'bg-teal-500 dark:bg-teal-400',
              },
              { label: 'Tools', tokens: 12000, colorClass: 'bg-amber-500 dark:bg-amber-400' },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
