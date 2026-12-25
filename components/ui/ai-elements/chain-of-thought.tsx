'use client';

import React, { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceTitle, TraceDescription, type TraceStatus } from '@/components/ui/ai-elements/activity-trace';
import { Badge } from '@/components/ui/components/status-badge';
import { ThinkingOrb } from '@/components/ui/ai-elements/thinking-orb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

/* -------------------------------------------------------------------------- */
/* Shared Measured Collapsible Helper (Matches TestSuiteResults)              */
/* -------------------------------------------------------------------------- */

function MeasuredCollapse({
  open,
  id,
  labelledBy,
  children,
  className,
}: {
  open: boolean;
  id: string;
  labelledBy: string;
  children: React.ReactNode;
  className?: string;
}) {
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
  }, [open, children]);

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          role="region"
          aria-labelledby={labelledBy}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { height: 0, opacity: 0, filter: 'blur(2px)' }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { height: measuredHeight || 'auto', opacity: 1, filter: 'blur(0px)' }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  height: 0,
                  opacity: 0,
                  filter: 'blur(2px)',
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
                  filter: { duration: 0.18, ease: EASE_OUT },
                }
          }
          className="overflow-hidden"
        >
          <div
            ref={innerRef}
            className={cn(
              'border-border/70 mt-0.5 ml-[11px] border-l py-1 pr-1 pl-3.5',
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

/* -------------------------------------------------------------------------- */
/* Animated Status Icon (Matches TestSuiteResults)                            */
/* -------------------------------------------------------------------------- */

function StepStatusIcon({
  status,
  icon,
}: {
  status: 'active' | 'pending' | 'complete' | 'error';
  icon?: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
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
          {icon ??
            (status === 'active' ? (
              <ThinkingOrb state="working" size={14} />
            ) : status === 'error' ? (
              <X
                className="h-3.5 w-3.5 stroke-[1.8] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : status === 'pending' ? (
              <Circle
                className="text-muted-foreground/60 h-3 w-3 stroke-[1.7]"
                aria-hidden="true"
              />
            ) : (
              <Check
                className="h-3.5 w-3.5 stroke-[1.8] text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* ChainOfThought Root & Context                                              */
/* -------------------------------------------------------------------------- */

interface ChainOfThoughtCtxValue {
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const ChainOfThoughtCtx = createContext<ChainOfThoughtCtxValue | null>(null);

function useChainOfThoughtCtx() {
  const ctx = useContext(ChainOfThoughtCtx);
  if (!ctx) throw new Error('ChainOfThought subcomponents must be used inside <ChainOfThought>');
  return ctx;
}

export interface ChainOfThoughtProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function ChainOfThought({
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  children,
  className,
}: ChainOfThoughtProps) {
  const [userOpen, setUserOpen] = useState<boolean>(defaultOpen);
  const baseId = useId();

  const expanded = controlledOpen ?? userOpen;
  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setUserOpen(next);
    onOpenChange?.(next);
  };

  return (
    <ChainOfThoughtCtx.Provider
      value={{
        expanded,
        setExpanded,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <Trace className={cn('w-full max-w-md', className)}>
        <div role="listitem" className="w-full">
          {children}
        </div>
      </Trace>
    </ChainOfThoughtCtx.Provider>
  );
}

export interface ChainOfThoughtHeaderProps {
  status?: 'running' | 'complete' | 'error';
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function ChainOfThoughtHeader({
  status = 'complete',
  icon,
  children,
  className,
}: ChainOfThoughtHeaderProps) {
  const { expanded, setExpanded, triggerId, contentId } = useChainOfThoughtCtx();
  const prefersReducedMotion = useReducedMotion();
  const stepStatus = status === 'running' ? 'active' : status === 'error' ? 'error' : 'complete';

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'group/cot-trigger inline-flex min-h-9 w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      <StepStatusIcon status={stepStatus} icon={icon} />
      <span
        className={cn(
          'min-w-0 truncate text-xs font-normal transition-colors duration-150',
          status === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'
        )}
      >
        {status === 'running' ? <TraceTitle status="running">{children}</TraceTitle> : children}
      </span>
      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
        className="text-muted-foreground/70 group-hover/cot-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
      </motion.span>
    </button>
  );
}

export interface ChainOfThoughtContentProps {
  keepMounted?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function ChainOfThoughtContent({
  children,
  className,
}: ChainOfThoughtContentProps) {
  const { expanded, triggerId, contentId } = useChainOfThoughtCtx();

  return (
    <MeasuredCollapse open={expanded} id={contentId} labelledBy={triggerId} className={className}>
      <Trace className="space-y-1">{children}</Trace>
    </MeasuredCollapse>
  );
}

export interface ChainOfThoughtStepProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  description?: React.ReactNode;
  status?: 'active' | 'pending' | 'complete' | 'error';
  defaultOpen?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const STEP_STATUS_MAP: Record<NonNullable<ChainOfThoughtStepProps['status']>, TraceStatus | undefined> = {
  active: 'running',
  pending: 'pending',
  complete: undefined,
  error: 'error',
};

export function ChainOfThoughtStep({
  icon,
  label,
  description,
  status = 'complete',
  defaultOpen = false,
  children,
  className,
}: ChainOfThoughtStepProps) {
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const traceStatus = STEP_STATUS_MAP[status];
  const hasChildren = Boolean(children);

  const labelEl = (
    <div className="min-w-0 flex-1">
      {status === 'active' ? (
        <TraceTitle status="running">{label}</TraceTitle>
      ) : (
        <span
          className={cn(
            'block min-w-0 truncate text-xs font-normal transition-colors duration-150',
            status === 'error'
              ? 'text-rose-600 dark:text-rose-400'
              : status === 'pending'
                ? 'text-muted-foreground'
                : 'text-foreground'
          )}
        >
          {label}
        </span>
      )}
      {description && <TraceDescription>{description}</TraceDescription>}
    </div>
  );

  return (
    <motion.div
      role="listitem"
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 4, filter: 'blur(2px)' }
      }
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={prefersReducedMotion ? { duration: 0.1 } : { duration: 0.2, ease: EASE_OUT }}
      className={cn('w-full', className)}
    >
      {hasChildren ? (
        <>
          <button
            id={`${baseId}-trigger`}
            type="button"
            aria-expanded={open}
            aria-controls={`${baseId}-content`}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              'group/cot-step inline-flex min-h-8 w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-0.5 text-left sm:min-h-7',
              '[-webkit-tap-highlight-color:transparent]',
              'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
              'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
              'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
            )}
          >
            <StepStatusIcon status={status} icon={icon} />
            {labelEl}
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
              className="text-muted-foreground/70 group-hover/cot-step:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
              aria-hidden="true"
            >
              <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
            </motion.span>
          </button>

          <MeasuredCollapse
            open={open}
            id={`${baseId}-content`}
            labelledBy={`${baseId}-trigger`}
          >
            {children}
          </MeasuredCollapse>
        </>
      ) : (
        <div
          data-status={traceStatus}
          className="inline-flex min-h-8 w-fit max-w-full items-center gap-2 px-1.5 py-0.5 sm:min-h-7"
        >
          <StepStatusIcon status={status} icon={icon} />
          {labelEl}
        </div>
      )}
    </motion.div>
  );
}

export function ChainOfThoughtSearchResults({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex flex-wrap gap-1.5', className)}>{children}</div>;
}

export function ChainOfThoughtSearchResult({
  children,
  href,
  className,
}: {
  children: React.ReactNode;
  href?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  const inner = href ? (
    <Badge
      variant="secondary"
      className={cn(
        'transition-[background-color,transform] duration-150 hover:bg-foreground/[0.12] active:scale-[0.97] dark:hover:bg-white/[0.18]',
        className
      )}
      render={
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      }
    />
  ) : (
    <Badge
      variant="secondary"
      className={cn('transition-colors duration-150', className)}
    >
      {children}
    </Badge>
  );

  return (
    <motion.span
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
      className="inline-flex"
    >
      {inner}
    </motion.span>
  );
}

export function ChainOfThoughtImage({
  src,
  alt,
  caption,
  className,
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.figure
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={prefersReducedMotion ? { duration: 0.1 } : { duration: 0.2, ease: EASE_OUT }}
      className={cn('overflow-hidden rounded-xl border border-border/70 bg-muted/30 p-2', className)}
    >
      <img src={src} alt={alt} className="max-h-48 w-full rounded-lg object-cover" />
      {caption && (
        <figcaption className="mt-1.5 text-[11px] text-muted-foreground">{caption}</figcaption>
      )}
    </motion.figure>
  );
}
