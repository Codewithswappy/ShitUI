'use client';

import React, { createContext, useContext, useState, useEffect, useId } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Search,
  Terminal as TerminalIcon,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type TraceStatus = 'running' | 'pending' | 'complete' | 'error';

interface CollapsibleCtx {
  expanded: boolean;
  setExpanded: (v: boolean) => void;
  triggerId: string;
  contentId: string;
}

const CollapsibleContext = createContext<CollapsibleCtx | null>(null);
const TraceLineContext = createContext<TraceStatus | undefined>(undefined);

function useTraceCollapsible() {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) throw new Error('TraceCollapsible subcomponents must be used inside <TraceCollapsible>.');
  return ctx;
}

function AnimatedWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');
  const stepDelay = Math.min(0.02, 0.12 / Math.max(words.length, 1));

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {words.map((word, i) => (
        <motion.span
          key={`${i}-${word}`}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, delay: i * stepDelay, ease: EASE_OUT }}
          className="inline-block"
        >
          {word}
          {i < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
}

export function Trace({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="list" className={cn('space-y-1.5', className)}>
      {children}
    </div>
  );
}

export function TraceCollapsible({
  isExpanded,
  defaultExpanded = false,
  onExpandedChange,
  children,
  className,
}: {
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  children: React.ReactNode;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultExpanded);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const expanded = isExpanded ?? internal;

  const setExpanded = (next: boolean) => {
    if (isExpanded === undefined) setInternal(next);
    onExpandedChange?.(next);
  };

  return (
    <CollapsibleContext.Provider
      value={{
        expanded,
        setExpanded,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <motion.div
        role="listitem"
        layout={prefersReducedMotion ? false : 'position'}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className={cn('w-full', className)}
      >
        {children}
      </motion.div>
    </CollapsibleContext.Provider>
  );
}

export function TraceCollapsibleTrigger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, setExpanded, triggerId, contentId } = useTraceCollapsible();
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        // Negative horizontal margin keeps the icon axis pixel-aligned with static TraceLines
        'group -mx-1.5 inline-flex min-h-9 sm:min-h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-muted/50 active:scale-[0.985]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className
      )}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
        className={cn(
          'shrink-0 text-muted-foreground/70 transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-foreground',
          expanded ? 'group-hover:-translate-y-[0.5px]' : 'group-hover:translate-y-[0.5px]'
        )}
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.6]" />
      </motion.span>
    </button>
  );
}

export function TraceCollapsibleContent({
  keepMounted = false,
  children,
  className,
}: {
  keepMounted?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = useTraceCollapsible();
  const prefersReducedMotion = useReducedMotion();

  const inner = (
    <motion.div
      initial={false}
      animate={prefersReducedMotion ? { opacity: expanded ? 1 : 0 } : { opacity: expanded ? 1 : 0, y: expanded ? 0 : -4 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      className={cn(
        // Aligns left guide rail directly beneath the 16px TraceIcon center (7.5px)
        'mt-1 ml-[7px] border-l border-border/75 py-0.5 pl-3.5 text-muted-foreground',
        className
      )}
    >
      {children}
    </motion.div>
  );

  if (keepMounted) {
    return (
      <motion.div
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!expanded}
        initial={false}
        animate={expanded ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
        className={cn('overflow-hidden', !expanded && 'pointer-events-none')}
      >
        {inner}
      </motion.div>
    );
  }

  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
          initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
          className="overflow-hidden"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className={cn(
              'mt-1 ml-[7px] border-l border-border/75 py-0.5 pl-3.5 text-muted-foreground',
              className
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface TraceLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  external?: boolean;
  children: React.ReactNode;
}

export function TraceLink({
  external = true,
  className,
  children,
  ...props
}: TraceLinkProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      role="listitem"
      layout={prefersReducedMotion ? false : 'position'}
      transition={{ duration: 0.2, ease: EASE_OUT }}
    >
      <a
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
        className={cn(
          'group -mx-1.5 inline-flex min-h-9 sm:min-h-7 max-w-full items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-muted/50 active:scale-[0.985]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          className
        )}
        {...props}
      >
        <span className="min-w-0 flex-1">{children}</span>
        {external && (
          <>
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 stroke-[1.6] text-muted-foreground/70 transition-[transform,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px] group-hover:text-foreground"
              aria-hidden="true"
            />
          </>
        )}
      </a>
    </motion.div>
  );
}

export function TraceLine({
  status,
  delay = 0,
  children,
  className,
}: {
  status?: TraceStatus;
  delay?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isInsideCollapsible = useContext(CollapsibleContext) !== null;

  return (
    <TraceLineContext.Provider value={status}>
      <motion.span
        role={isInsideCollapsible ? undefined : 'listitem'}
        layout={prefersReducedMotion || isInsideCollapsible ? false : 'position'}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, delay: prefersReducedMotion ? 0 : delay, ease: EASE_OUT }}
        data-status={status}
        className={cn('flex min-h-6 max-w-full items-center gap-2 text-xs', className)}
      >
        {children}
      </motion.span>
    </TraceLineContext.Provider>
  );
}

export function TraceIcon({
  status: propStatus,
  children,
  className,
}: {
  status?: TraceStatus;
  children?: React.ReactNode;
  className?: string;
}) {
  const ctxStatus = useContext(TraceLineContext);
  const status = propStatus ?? ctxStatus;
  const prefersReducedMotion = useReducedMotion();

  if (children) {
    return (
      <motion.span
        initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        className={cn(
          'inline-flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110',
          className
        )}
        aria-hidden="true"
      >
        {children}
      </motion.span>
    );
  }

  const iconKey = status ?? 'complete';

  return (
    <span className={cn('inline-flex h-4 w-4 shrink-0 items-center justify-center', className)} aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={iconKey}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.72, rotate: status === 'complete' || !status ? -12 : 0 }
          }
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          className="inline-flex items-center justify-center"
        >
          {status === 'running' ? (
            <ThinkingOrb state="working" size={16} />
          ) : status === 'error' ? (
            <AlertCircle className="h-3.5 w-3.5 stroke-[1.6] text-rose-600 dark:text-rose-400" />
          ) : status === 'pending' ? (
            <span className="block h-1.5 w-1.5 rounded-full bg-muted-foreground/45" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 stroke-[1.8] text-emerald-600 dark:text-emerald-400" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function TraceTitle({
  status: propStatus,
  children,
  className,
}: {
  status?: TraceStatus;
  children: React.ReactNode;
  className?: string;
}) {
  const ctxStatus = useContext(TraceLineContext);
  const status = propStatus ?? ctxStatus;
  const prefersReducedMotion = useReducedMotion();

  if (status === 'running' && !prefersReducedMotion) {
    return (
      <motion.span
        animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        style={{ backgroundSize: '200% 100%' }}
        className={cn(
          'truncate bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_38%,var(--foreground)_50%,var(--muted-foreground)_62%,var(--muted-foreground)_100%)] bg-clip-text text-xs font-normal leading-snug tracking-tight text-transparent forced-colors:text-[CanvasText]',
          className
        )}
      >
        {children}
      </motion.span>
    );
  }

  return (
    <span
      className={cn(
        'truncate text-xs font-normal leading-snug tracking-tight transition-colors duration-150',
        status === 'running'
          ? 'text-muted-foreground'
          : status === 'error'
            ? 'text-rose-600 dark:text-rose-400'
            : status === 'pending'
              ? 'text-muted-foreground/80'
              : 'text-foreground/85 group-hover:text-foreground',
        className
      )}
    >
      {typeof children === 'string' ? <AnimatedWords text={children} /> : children}
    </span>
  );
}

export function TraceDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { opacity: 0, x: -3 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      className={cn(
        'shrink-0 text-[11px] leading-relaxed tabular-nums text-muted-foreground',
        className
      )}
    >
      {children}
    </motion.span>
  );
}

export default function TraceDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    setRunning(true);
    const t = setTimeout(() => setRunning(false), 1600);
    return () => clearTimeout(t);
  }, [runId]);

  return (
    <LayoutGroup>
      <div className="flex min-h-[216px] w-full flex-col items-center justify-start p-4 pt-6">
        <div className="w-full max-w-md space-y-3">
          <Trace key={runId}>
            <TraceLine delay={0}>
              <TraceIcon>
                <Search className="h-3.5 w-3.5 stroke-[1.6]" />
              </TraceIcon>
              <TraceTitle>Searched workspace for rate limits</TraceTitle>
              <TraceDescription>12ms</TraceDescription>
            </TraceLine>

            <TraceCollapsible defaultExpanded>
              <TraceCollapsibleTrigger>
                <TraceLine delay={0.045}>
                  <TraceIcon>
                    <TerminalIcon className="h-3.5 w-3.5 stroke-[1.6]" />
                  </TraceIcon>
                  <TraceTitle>Ran node --version</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <code className="font-mono text-[11px] text-foreground">v22.14.0</code>
              </TraceCollapsibleContent>
            </TraceCollapsible>

            <TraceLink href="https://nextjs.org/docs">
              <TraceLine delay={0.09}>
                <TraceIcon>
                  <Search className="h-3.5 w-3.5 stroke-[1.6]" />
                </TraceIcon>
                <TraceTitle>Read Next.js caching reference</TraceTitle>
              </TraceLine>
            </TraceLink>

            <div role="status" aria-live="polite">
              <TraceLine delay={0.135} status={running ? 'running' : 'complete'}>
                <TraceIcon />
                <TraceTitle>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={running ? 'running-text' : 'done-text'}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="inline-block"
                    >
                      {running ? (
                        'Running integration suite...'
                      ) : (
                        <AnimatedWords text="Passed 14 integration checks" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </TraceTitle>
                <AnimatePresence initial={false}>
                  {!running && <TraceDescription key="dur">1.6s</TraceDescription>}
                </AnimatePresence>
              </TraceLine>
            </div>
          </Trace>

          <motion.div
            layout={prefersReducedMotion ? false : 'position'}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="pt-0.5"
          >
            <button
              type="button"
              onClick={() => setRunId((n) => n + 1)}
              className="group inline-flex min-h-9 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-muted/55 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.5)] [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-muted/40 dark:shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <motion.span
                key={runId}
                initial={prefersReducedMotion ? false : { rotate: -180 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.26, ease: EASE_OUT }}
                className="inline-flex"
                aria-hidden="true"
              >
                <RotateCcw className="h-3 w-3 stroke-[1.6] transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45" />
              </motion.span>
              <span>Replay</span>
            </button>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
}
