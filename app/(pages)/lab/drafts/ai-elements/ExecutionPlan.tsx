'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleDot,
  RotateCcw,
  Route,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceIcon, TraceLine, TraceTitle, type TraceStatus } from './ActivityTrace';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type PlanStepStatus = 'done' | 'active' | 'running' | 'pending' | 'error';

export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
}

export interface DataPlanPart {
  type: string;
  id?: string;
  data?: {
    title?: string;
    description?: string;
    steps?: PlanStep[];
  };
}

/**
 * Extracts the latest `data-plan` part from AI SDK message parts.
 */
export function extractPlanData(parts: readonly DataPlanPart[]) {
  return parts.find((part) => part.type === 'data-plan')?.data ?? null;
}

function MorphDigit({ value, className }: { value: string; className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <span className={cn('tabular-nums', className)}>{value}</span>;
  }
  return (
    <span className={cn('relative inline-flex overflow-hidden tabular-nums', className)}>
      <span className="sr-only">{value}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          aria-hidden="true"
          initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -5, filter: 'blur(2px)' }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Composable Plan Context                                                    */
/* -------------------------------------------------------------------------- */

interface PlanContextValue {
  isStreaming: boolean;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const PlanCtx = createContext<PlanContextValue | null>(null);

function usePlanCtx() {
  const ctx = useContext(PlanCtx);
  if (!ctx) throw new Error('Plan subcomponents must be used inside <Plan>');
  return ctx;
}

export interface PlanProps {
  title?: string;
  /** Optional overview text shown inside PlanContent above the steps. */
  description?: string;
  steps?: PlanStep[];
  isStreaming?: boolean;
  open?: boolean;
  defaultExpanded?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Auto-collapse once all steps are done (unless user manually toggled). */
  autoCollapse?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays the agent's upfront execution plan with done/running/pending progress.
 * Built on Trace with ResizeObserver-measured height animations.
 */
export function Plan({
  title = 'Execution Plan',
  description,
  steps = [],
  isStreaming = false,
  open: controlledOpen,
  defaultExpanded = true,
  onOpenChange,
  autoCollapse = false,
  children,
  className,
}: PlanProps) {
  const [userExpanded, setUserExpanded] = useState<boolean | undefined>(
    autoCollapse ? undefined : defaultExpanded
  );
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();

  const doneCount = steps.filter((s) => s.status === 'done').length;
  const allDone = steps.length > 0 && doneCount === steps.length;

  const expanded =
    controlledOpen ?? userExpanded ?? (autoCollapse ? !allDone || isStreaming : defaultExpanded);

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setUserExpanded(next);
    onOpenChange?.(next);
  };

  return (
    <PlanCtx.Provider
      value={{
        isStreaming,
        expanded,
        setExpanded,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <Trace className={className}>
        <motion.div
          role="listitem"
          layout={prefersReducedMotion ? false : 'position'}
          transition={SPRING_SNAPPY}
          className="w-full"
        >
          {children ?? (
            <>
              <PlanHeader>
                <PlanTitle>{title}</PlanTitle>
                {steps.length > 0 && (
                  <PlanDescription>
                    <MorphDigit value={String(doneCount)} /> of {steps.length} done
                  </PlanDescription>
                )}
              </PlanHeader>
              <PlanContent>
                {description && <p className="text-muted-foreground/90 mb-1.5 text-[11.5px] leading-relaxed">{description}</p>}
                <Trace className="space-y-1">
                  {steps.map((step) => (
                    <PlanStepRow key={step.id} status={step.status}>
                      {step.title}
                    </PlanStepRow>
                  ))}
                </Trace>
              </PlanContent>
            </>
          )}
        </motion.div>
      </Trace>
    </PlanCtx.Provider>
  );
}

export function PlanHeader({
  icon,
  children,
  className,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const { isStreaming, expanded, setExpanded, triggerId, contentId } = usePlanCtx();
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'group/plan-trigger flex min-h-9 w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      <TraceLine status={isStreaming ? 'running' : undefined} className="min-w-0 flex-1">
        <TraceIcon>{icon ?? <Route className="h-3.5 w-3.5 stroke-[1.6]" />}</TraceIcon>
        {children}
      </TraceLine>
      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
        className="text-muted-foreground/70 group-hover/plan-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
      </motion.span>
    </button>
  );
}

export function PlanTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { isStreaming } = usePlanCtx();
  return (
    <TraceTitle status={isStreaming ? 'running' : undefined} className={className}>
      {children}
    </TraceTitle>
  );
}

export function PlanDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('text-muted-foreground/80 shrink-0 text-[11px] tabular-nums', className)}>
      {children}
    </span>
  );
}

export function PlanTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function PlanAction({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('inline-flex shrink-0 items-center gap-1', className)}>{children}</div>;
}

export function PlanContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = usePlanCtx();
  const prefersReducedMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => setMeasuredHeight(el.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, children]);

  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
          initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { height: measuredHeight || 'auto', opacity: 1 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  height: 0,
                  opacity: 0,
                  transition: {
                    height: { duration: 0.2, ease: EASE_OUT },
                    opacity: { duration: 0.14, ease: EASE_OUT },
                  },
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.1 }
              : {
                  height: SPRING_SNAPPY,
                  opacity: { duration: 0.18, ease: EASE_OUT },
                }
          }
          className="overflow-hidden"
        >
          <div
            ref={innerRef}
            className={cn(
              'border-border/70 text-muted-foreground mt-0.5 ml-[11px] border-l py-1 pr-1 pl-3',
              className
            )}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PlanFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('text-muted-foreground mt-2 flex items-center justify-between gap-2 text-[11px]', className)}>
      {children}
    </div>
  );
}

export function PlanStepRow({
  status,
  children,
  className,
}: {
  status: PlanStepStatus;
  children: React.ReactNode;
  className?: string;
}) {
  const { isStreaming } = usePlanCtx();
  const prefersReducedMotion = useReducedMotion();
  const isActive = status === 'active' || status === 'running';
  const traceStatus: TraceStatus | undefined =
    isActive && isStreaming ? 'running' : status === 'error' ? 'error' : status === 'pending' ? 'pending' : 'complete';

  const iconKey = `${status}-${isStreaming}`;

  return (
    <div role="listitem" className={cn('flex min-h-6 w-full items-center gap-2 px-1.5 py-0.5 text-xs', className)}>
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={iconKey}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
            }
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
            }
            transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
            className="inline-flex items-center justify-center"
          >
            {status === 'done' ? (
              <CheckCircle2
                className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : status === 'error' ? (
              <AlertCircle
                className="h-3.5 w-3.5 stroke-[1.7] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : isActive && isStreaming ? (
              <ThinkingOrb state="solving" size={14} />
            ) : isActive ? (
              <CircleDot className="text-foreground/80 h-3.5 w-3.5 stroke-[1.7]" aria-hidden="true" />
            ) : (
              <Circle className="text-muted-foreground/55 h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      {traceStatus === 'running' ? (
        <TraceTitle status="running">{children}</TraceTitle>
      ) : (
        <span
          className={cn(
            'min-w-0 truncate transition-colors duration-150',
            status === 'done' && 'text-muted-foreground',
            status === 'error' && 'text-rose-600 dark:text-rose-400',
            isActive && !isStreaming && 'text-foreground',
            status === 'pending' && 'text-foreground/85'
          )}
        >
          {children}
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Plan Progression + Plan with Details)                   */
/* -------------------------------------------------------------------------- */

const INITIAL_STEPS: PlanStep[] = [
  { id: '1', title: 'Design signed webhook payload', status: 'active' },
  { id: '2', title: 'Add idempotency key store', status: 'pending' },
  { id: '3', title: 'Configure dead-letter retry queue', status: 'pending' },
  { id: '4', title: 'Run delivery latency benchmarks', status: 'pending' },
];

export default function PlanDemo() {
  const [steps, setSteps] = useState<PlanStep[]>(INITIAL_STEPS);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (tick >= INITIAL_STEPS.length) return;
    const timer = setTimeout(() => {
      setSteps((prev) =>
        prev.map((s, idx) => {
          if (idx <= tick) return { ...s, status: 'done' };
          if (idx === tick + 1) return { ...s, status: 'active' };
          return s;
        })
      );
      setTick((t) => t + 1);
    }, 1050);
    return () => clearTimeout(timer);
  }, [tick]);

  const replay = () => {
    setSteps(INITIAL_STEPS);
    setTick(0);
  };

  const isStreaming = tick < INITIAL_STEPS.length;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Live Execution Plan */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {isStreaming ? 'Executing plan…' : 'Plan complete'}
          </span>
          <button
            type="button"
            onClick={replay}
            className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
          >
            <RotateCcw
              className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
              aria-hidden="true"
            />
            <span>Replay</span>
          </button>
        </div>

        <Plan
          title="Plan: ship multi-region webhooks"
          steps={steps}
          isStreaming={isStreaming}
          autoCollapse
        />
      </div>

      {/* 2. Plan with Overview Description & Paused State */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Plan with Details · Paused Stream
        </span>
        <Plan
          title="Plan: harden auth session flow"
          description="Switches session rotation to Edge middleware before rollout."
          isStreaming={false}
          steps={[
            { id: 'd1', title: 'Extract JWT verifier', status: 'done' },
            { id: 'd2', title: 'Add refresh token rotation', status: 'active' },
            { id: 'd3', title: 'Verify OAuth callback cookies', status: 'pending' },
          ]}
        />
      </div>
    </div>
  );
}
