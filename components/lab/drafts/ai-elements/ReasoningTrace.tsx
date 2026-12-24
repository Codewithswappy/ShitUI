'use client';

import React, { useState, useEffect, useId, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, RotateCcw, Globe, Database } from 'lucide-react';
import { ThinkingOrb as StardustOrb } from './ThinkingOrb';
import {
  Trace as ActivityTrace,
  TraceCollapsible as ActivityTraceCollapsible,
  TraceCollapsibleTrigger as ActivityTraceCollapsibleTrigger,
  TraceCollapsibleContent as ActivityTraceCollapsibleContent,
  TraceLine as ActivityTraceLine,
  TraceIcon as ActivityTraceIcon,
  TraceTitle as ActivityTraceTitle,
  TraceDescription as ActivityTraceDescription,
} from './ActivityTrace';
import { Bubble, BubbleContent } from './MessageBubble';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type ReasoningStepStatus = 'pending' | 'active' | 'done';

export type ReasoningSource =
  | string
  | {
      label: string;
      href?: string;
      icon?: React.ReactNode;
    };

export interface ReasoningStep {
  id: string;
  title: string;
  detail?: string;
  /** Sources or tools consulted in this step (e.g. "Google Search", "CRM", or link objects) */
  tags?: ReasoningSource[];
  status: ReasoningStepStatus;
}

export interface ReasoningProps {
  steps: ReasoningStep[];
  /** Override streaming state; inferred from active/pending steps if omitted */
  isStreaming?: boolean;
  /** Elapsed thinking time in seconds (e.g. 4.5 -> "Thought for 4.5s") */
  durationSeconds?: number;
  /** Header text while streaming. Default: "Thinking" */
  streamingLabel?: string;
  /** Header text when complete. Default: "Thought" */
  completedLabel?: string;
  /** Auto-collapse when thinking finishes. Default: true */
  autoCollapse?: boolean;
  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state. Default: true */
  defaultOpen?: boolean;
  /** Callback when expanded state changes */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Luminous dual-ring plasma orb for active thinking states.
 */
function ThinkingOrb({
  size = 'md',
  active = true,
  prefersReducedMotion,
}: {
  size?: 'sm' | 'md';
  active?: boolean;
  prefersReducedMotion: boolean | null;
}) {
  const dim = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  if (!active) {
    return (
      <motion.span
        initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        aria-hidden="true"
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
          dim
        )}
      >
        <Check className={size === 'md' ? 'h-3 w-3 stroke-[2.4]' : 'h-2.5 w-2.5 stroke-[2.4]'} />
      </motion.span>
    );
  }

  return <StardustOrb state="weaving" size={size === 'md' ? 20 : 16} />;
}

function StepNode({
  status,
  orbLayoutId,
  prefersReducedMotion,
}: {
  status: ReasoningStepStatus;
  orbLayoutId: string;
  prefersReducedMotion: boolean | null;
}) {
  if (status === 'active') {
    return (
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <motion.span
          layoutId={prefersReducedMotion ? undefined : orbLayoutId}
          transition={{ type: 'spring', stiffness: 280, damping: 28, mass: 0.85 }}
          className="relative z-10 flex items-center justify-center"
        >
          <ThinkingOrb size="sm" active prefersReducedMotion={prefersReducedMotion} />
        </motion.span>
      </span>
    );
  }

  if (status === 'done') {
    return (
      <motion.span
        initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25, delay: 0.08 }}
        className="flex h-4 w-4 shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />
      </motion.span>
    );
  }

  return (
    <span className="flex h-4 w-4 shrink-0 items-center justify-center gap-[2px]" aria-hidden="true">
      {[0, 0.2, 0.4].map((delay, i) => (
        <motion.span
          key={i}
          animate={prefersReducedMotion ? undefined : { opacity: [0.25, 0.85, 0.25] }}
          transition={{ duration: 1.4, delay, repeat: Infinity, ease: 'easeInOut' }}
          className="h-[2.5px] w-[2.5px] rounded-full bg-muted-foreground/60"
        />
      ))}
    </span>
  );
}

function ShimmerText({
  children,
  active,
  className,
  prefersReducedMotion,
}: {
  children: React.ReactNode;
  active: boolean;
  className?: string;
  prefersReducedMotion: boolean | null;
}) {
  if (!active || prefersReducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span
      animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
      style={{ backgroundSize: '200% 100%' }}
      className={cn(
        'bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_38%,var(--foreground)_50%,var(--muted-foreground)_62%,var(--muted-foreground)_100%)] bg-clip-text text-transparent',
        className
      )}
    >
      {children}
    </motion.span>
  );
}

/**
 * Collapsible container for Trace content.
 */
export function TraceCollapsible({
  open,
  id,
  labelledBy,
  children,
}: {
  open: boolean;
  id: string;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          role="region"
          aria-labelledby={labelledBy}
          initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.1 }
              : { type: 'spring', stiffness: 320, damping: 32 }
          }
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Timeline list of reasoning steps.
 */
export function Trace({
  steps,
  className,
}: {
  steps: ReasoningStep[];
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const traceId = useId();
  const orbLayoutId = `${traceId}-active-orb`;

  return (
    <ol className={cn('mt-2.5 ml-1', className)}>
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        const isActive = step.status === 'active';
        const isPending = step.status === 'pending';

        return (
          <motion.li
            key={step.id}
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={
              prefersReducedMotion
                ? { duration: 0.1 }
                : {
                    height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.26, delay: 0.06 },
                  }
            }
            className="relative overflow-hidden"
          >
            <div className={cn('relative flex items-start gap-3', !isLast && 'pb-3.5')}>
              {!isLast && (
                <motion.span
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'top' }}
                  className="absolute left-[7.5px] top-5 bottom-0.5 w-px bg-border/65"
                />
              )}

              <div className="mt-0.5">
                <StepNode
                  status={step.status}
                  orbLayoutId={orbLayoutId}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>

              <motion.div
                initial={prefersReducedMotion ? false : { y: 5 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 flex-1"
              >
                <p
                  className={cn(
                    'text-xs leading-snug transition-colors duration-200',
                    isActive
                      ? 'font-medium text-foreground'
                      : isPending
                        ? 'font-normal text-muted-foreground/75'
                        : 'font-normal text-muted-foreground'
                  )}
                >
                  <ShimmerText active={isActive} prefersReducedMotion={prefersReducedMotion}>
                    {step.title}
                  </ShimmerText>
                </p>

                <AnimatePresence initial={false}>
                  {step.detail && !isPending && (
                    <motion.p
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        'mt-1 overflow-hidden text-[11px] leading-relaxed',
                        isActive ? 'text-muted-foreground' : 'text-muted-foreground/80'
                      )}
                    >
                      {step.detail}
                    </motion.p>
                  )}
                </AnimatePresence>

                {step.tags && step.tags.length > 0 && !isPending && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {step.tags.map((source, tIdx) => {
                      const label = typeof source === 'string' ? source : source.label;
                      const href = typeof source === 'string' ? undefined : source.href;
                      const icon = typeof source === 'string' ? undefined : source.icon;
                      const pillClass =
                        'inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors';

                      return (
                        <motion.span
                          key={label}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 4, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                          transition={{ duration: 0.22, delay: 0.08 + tIdx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                pillClass,
                                'hover:border-border hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                              )}
                            >
                              {icon}
                              <span>{label}</span>
                            </a>
                          ) : (
                            <span className={pillClass}>
                              {icon}
                              <span>{label}</span>
                            </span>
                          )}
                        </motion.span>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

/**
 * Reasoning line: reads "Thinking" and opens while streaming,
 * then reads "Thought" (with duration) and closes when done.
 */
export function Reasoning({
  steps,
  isStreaming: controlledStreaming,
  durationSeconds,
  streamingLabel = 'Thinking',
  completedLabel = 'Thought',
  autoCollapse = true,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  className,
}: ReasoningProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const panelId = `${baseId}-panel`;

  const hasSteps = steps.length > 0;
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const isStreaming =
    controlledStreaming ??
    (!hasSteps || steps.some((s) => s.status === 'active' || s.status === 'pending'));

  const prevStreamingRef = useRef(isStreaming);

  // Open while thinking, close smoothly when thinking finishes
  useEffect(() => {
    const wasStreaming = prevStreamingRef.current;
    prevStreamingRef.current = isStreaming;

    if (!wasStreaming && isStreaming) {
      if (controlledOpen === undefined) setInternalOpen(true);
      onOpenChange?.(true);
    } else if (wasStreaming && !isStreaming && autoCollapse) {
      const t = setTimeout(() => {
        if (controlledOpen === undefined) setInternalOpen(false);
        onOpenChange?.(false);
      }, 420);
      return () => clearTimeout(t);
    }
  }, [isStreaming, autoCollapse, controlledOpen, onOpenChange]);

  const isOpen = (controlledOpen ?? internalOpen) && hasSteps;

  const toggleOpen = () => {
    if (!hasSteps) return;
    const next = !isOpen;
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  const summaryText = isStreaming
    ? `${streamingLabel}...`
    : durationSeconds !== undefined
      ? `${completedLabel} for ${durationSeconds.toFixed(1)}s`
      : completedLabel;

  return (
    <div className={cn('w-full max-w-md', className)}>
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggleOpen}
        className="group inline-flex min-h-8 cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ThinkingOrb size="md" active={isStreaming} prefersReducedMotion={prefersReducedMotion} />

        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isStreaming ? 'thinking' : 'thought'}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center"
          >
            <ShimmerText
              active={isStreaming}
              prefersReducedMotion={prefersReducedMotion}
              className={cn(
                'text-sm font-normal tracking-tight transition-colors',
                !isStreaming && 'text-muted-foreground group-hover:text-foreground'
              )}
            >
              {summaryText}
            </ShimmerText>
          </motion.span>
        </AnimatePresence>

        {hasSteps && (
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }}
            className="text-muted-foreground/65 transition-colors group-hover:text-foreground"
            aria-hidden="true"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </motion.span>
        )}
      </button>

      <p className="sr-only" aria-live="polite">
        {isStreaming
          ? `${streamingLabel}: ${doneCount} of ${steps.length} steps complete`
          : `${summaryText}, ${steps.length} steps complete`}
      </p>

      <TraceCollapsible open={isOpen} id={panelId} labelledBy={triggerId}>
        <Trace steps={steps} />
      </TraceCollapsible>
    </div>
  );
}

export const ReasoningTrace = Reasoning;

interface ReasoningStreamContextValue {
  isStreaming: boolean;
  duration?: number;
}

const ReasoningStreamContext = React.createContext<ReasoningStreamContextValue>({
  isStreaming: false,
});

export function useReasoning() {
  return React.useContext(ReasoningStreamContext);
}

export function ReasoningStream({
  isStreaming = false,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  children,
  className,
}: {
  isStreaming?: boolean;
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}) {
  const [userOpen, setUserOpen] = useState<boolean | undefined>(defaultOpen);
  const controlled = open !== undefined;
  const resolvedOpen = controlled ? open : userOpen ?? isStreaming;

  const handleOpenChange = (next: boolean) => {
    if (!controlled) setUserOpen(next);
    onOpenChange?.(next);
  };

  return (
    <ReasoningStreamContext.Provider value={{ isStreaming, duration }}>
      <ActivityTrace className={className}>
        <ActivityTraceCollapsible
          isExpanded={resolvedOpen}
          onExpandedChange={handleOpenChange}
        >
          {children}
        </ActivityTraceCollapsible>
      </ActivityTrace>
    </ReasoningStreamContext.Provider>
  );
}

export function ReasoningTrigger({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { isStreaming, duration } = useReasoning();
  const label = isStreaming ? 'Thinking' : 'Thought';

  return (
    <ActivityTraceCollapsibleTrigger className={className}>
      <ActivityTraceLine status={isStreaming ? 'running' : 'complete'}>
        <ActivityTraceIcon />
        <ActivityTraceTitle>{children ?? label}</ActivityTraceTitle>
        {!isStreaming && duration !== undefined && (
          <ActivityTraceDescription>{duration.toFixed(1)}s</ActivityTraceDescription>
        )}
      </ActivityTraceLine>
    </ActivityTraceCollapsibleTrigger>
  );
}

function StreamingWords({ text }: { text: string }) {
  const prefersReducedMotion = useReducedMotion();
  const tokens = React.useMemo(() => text.split(/(\s+)/), [text]);

  if (!text) return null;

  return (
    <>
      {tokens.map((token, i) => {
        if (!token) return null;
        if (/^\s+$/.test(token)) {
          return <React.Fragment key={i}>{token}</React.Fragment>;
        }
        return (
          <motion.span
            key={i}
            initial={prefersReducedMotion ? false : { opacity: 0, filter: 'blur(4px)', y: 2 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="inline-block will-change-[opacity,filter,transform]"
          >
            {token}
          </motion.span>
        );
      })}
    </>
  );
}

export function ReasoningContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <ActivityTraceCollapsibleContent
      keepMounted
      className={cn('whitespace-pre-wrap text-xs leading-relaxed', className)}
    >
      {typeof children === 'string' ? <StreamingWords text={children} /> : children}
    </ActivityTraceCollapsibleContent>
  );
}

const DEMO_STEPS: Omit<ReasoningStep, 'status'>[] = [
  {
    id: 'context',
    title: 'Searching lead & company context.',
    detail: 'Acme Corp, team of 18, evaluating annual seat upgrade...',
    tags: [
      { label: 'Google Search', icon: <Globe className="h-2.5 w-2.5" aria-hidden="true" /> },
      { label: 'CRM', icon: <Database className="h-2.5 w-2.5" aria-hidden="true" /> },
    ],
  },
  {
    id: 'policy',
    title: 'Consulting the pricing policy...',
    detail:
      'Reviewing multi-year seat tiers, volume discounts, and onboarding credits to tailor the most accurate proposal for their team size.',
  },
  {
    id: 'finalize',
    title: 'Drafting tailored proposal',
  },
];

const STREAM_WORDS =
  'Checking Acme Corp’s 18 active seats against annual enterprise tiers… Multi-year seat count qualifies for the 20% volume discount and onboarding credits. Summarizing the pricing breakdown cleanly.'.split(
    ' '
  );

const DEMO_TABS = ['Streaming Text', 'Step Trace'] as const;
type DemoTab = (typeof DEMO_TABS)[number];

export default function ReasoningTraceDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [tab, setTab] = useState<DemoTab>('Streaming Text');
  const [runId, setRunId] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [showResult, setShowResult] = useState(false);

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

  useEffect(() => {
    setVisibleCount(0);
    setCompletedCount(0);
    setElapsed(0);
    setShowResult(false);

    let cancelled = false;
    const schedule: Array<[number, () => void]> = [
      [700, () => setVisibleCount(1)],
      [1900, () => { setCompletedCount(1); setVisibleCount(2); }],
      [3400, () => { setCompletedCount(2); setVisibleCount(3); }],
      [4400, () => setCompletedCount(3)],
      [4950, () => setShowResult(true)],
    ];

    const timers = schedule.map(([ms, fn]) =>
      setTimeout(() => {
        if (!cancelled) fn();
      }, ms)
    );

    const start = performance.now();
    const interval = setInterval(() => {
      if (!cancelled) {
        setElapsed((performance.now() - start) / 1000);
      }
    }, 80);

    const stopTimer = setTimeout(() => clearInterval(interval), 4450);

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      clearInterval(interval);
      clearTimeout(stopTimer);
    };
  }, [runId]);

  const liveSteps: ReasoningStep[] = DEMO_STEPS.slice(0, visibleCount).map((s, idx) => ({
    ...s,
    status: idx < completedCount ? 'done' : idx === completedCount ? 'active' : 'pending',
  }));

  return (
    <div className="flex w-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div
          role="tablist"
          aria-label="Reasoning examples"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {DEMO_TABS.map((item) => {
            const isSelected = tab === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setTab(item)}
                className={cn(
                  'relative min-h-8 sm:min-h-7 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-normal [-webkit-tap-highlight-color:transparent]',
                  'transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isSelected
                    ? 'text-background'
                    : 'bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : 'reasoning-tab-pill'}
                    transition={{ type: 'spring', duration: 0.22, bounce: 0 }}
                    className="absolute inset-0 rounded-full bg-foreground"
                  />
                )}
                <span className="relative z-[1]">{item}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.15, ease: EASE_OUT }}
            className="space-y-4"
          >
            <div className="flex justify-end">
              <Bubble align="end" variant="default">
                <BubbleContent>
                  Does Acme Corp qualify for an annual upgrade discount on 18 seats?
                </BubbleContent>
              </Bubble>
            </div>

            {tab === 'Streaming Text' ? (
              <div className="min-h-[140px] space-y-3">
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
            ) : (
              <>
                <Reasoning
                  steps={liveSteps}
                  isStreaming={completedCount < DEMO_STEPS.length}
                  durationSeconds={elapsed}
                />

                <AnimatePresence>
                  {showResult && (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="pl-1 text-xs leading-relaxed text-foreground/90"
                    >
                      Acme Corp qualifies for the <span className="font-medium text-foreground">20% annual volume discount</span> on 18 seats, plus complimentary onboarding credits.
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setRunId((n) => n + 1)}
                    className="inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1.5 rounded-full border border-border/75 bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-colors duration-150 hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
