'use client';

import React, { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace } from './ActivityTrace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export interface StackFrame {
  fn: string;
  location: string;
  internal?: boolean;
}

export interface ParsedStackTrace {
  errorName: string;
  message: string;
  frames: StackFrame[];
}

/**
 * Parses a raw JS/Node stack trace string into structured error name, message, and frames.
 */
export function parseStackTrace(raw: string): ParsedStackTrace {
  const lines = raw.trim().split('\n');
  const first = lines[0] ?? 'Error';
  const colonIdx = first.indexOf(':');
  const errorName = colonIdx > 0 ? first.slice(0, colonIdx).trim() : 'Error';
  const message = colonIdx > 0 ? first.slice(colonIdx + 1).trim() : first;

  const frames: StackFrame[] = [];
  for (const line of lines.slice(1)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('at ')) continue;
    const body = trimmed.slice(3).trim();
    const parenMatch = body.match(/^(.*?)\s*\((.*)\)$/);
    const fn = parenMatch ? parenMatch[1].trim() || '<anonymous>' : '<anonymous>';
    const location = parenMatch ? parenMatch[2].trim() : body;
    const internal =
      location.startsWith('node:') ||
      location.includes('node_modules') ||
      location.includes('<anonymous>');
    frames.push({ fn, location, internal });
  }

  return { errorName, message, frames };
}

/* -------------------------------------------------------------------------- */
/* StackTrace Context                                                         */
/* -------------------------------------------------------------------------- */

interface StackTraceCtxValue {
  errorName: string;
  message: string;
  frames: StackFrame[];
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  showInternal: boolean;
  setShowInternal: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const StackTraceCtx = createContext<StackTraceCtxValue | null>(null);

function useStackTraceCtx() {
  const ctx = useContext(StackTraceCtx);
  if (!ctx) throw new Error('StackTrace subcomponents must be used inside <StackTrace>');
  return ctx;
}

export interface StackTraceProps {
  errorName?: string;
  message?: string;
  frames?: StackFrame[];
  /** Optional raw stack string (auto-parsed when `frames` is omitted). */
  trace?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultShowInternal?: boolean;
  onFrameClick?: (frame: StackFrame) => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays a failed tool call or runtime exception and its stack frames.
 * Built on Trace with ResizeObserver-measured height animations and internal frame filtering.
 */
export function StackTrace({
  errorName,
  message,
  frames,
  trace,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  defaultShowInternal = false,
  onFrameClick,
  children,
  className,
}: StackTraceProps) {
  const parsed = trace ? parseStackTrace(trace) : null;
  const resolvedName = errorName ?? parsed?.errorName ?? 'Error';
  const resolvedMessage = message ?? parsed?.message ?? '';
  const resolvedFrames = frames ?? parsed?.frames ?? [];

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [showInternal, setShowInternal] = useState(defaultShowInternal);
  const baseId = useId();

  const expanded = controlledOpen ?? internalOpen;
  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    <StackTraceCtx.Provider
      value={{
        errorName: resolvedName,
        message: resolvedMessage,
        frames: resolvedFrames,
        expanded,
        setExpanded,
        showInternal,
        setShowInternal,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <Trace className={className}>
        <div role="listitem" className="w-full">
          {children ?? (
            <>
              <div className="flex flex-wrap items-center gap-1">
                <StackTraceHeader>
                  <StackTraceError />
                </StackTraceHeader>
                <StackTraceActions>
                  <StackTraceInternalToggle />
                  <StackTraceCopyButton />
                </StackTraceActions>
              </div>
              <StackTraceContent>
                <StackTraceFrames onFrameClick={onFrameClick} />
              </StackTraceContent>
            </>
          )}
        </div>
      </Trace>
    </StackTraceCtx.Provider>
  );
}

export function StackTraceHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, setExpanded, triggerId, contentId, frames } = useStackTraceCtx();
  const prefersReducedMotion = useReducedMotion();
  const hasFrames = frames.length > 0;

  return (
    <button
      id={triggerId}
      type="button"
      disabled={!hasFrames}
      aria-expanded={hasFrames ? expanded : undefined}
      aria-controls={hasFrames ? contentId : undefined}
      onClick={() => hasFrames && setExpanded(!expanded)}
      className={cn(
        'group/st-trigger inline-flex min-h-9 w-fit max-w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        hasFrames &&
          'cursor-pointer hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      <AlertCircle
        className="h-3.5 w-3.5 shrink-0 stroke-[1.7] text-rose-600 dark:text-rose-400"
        aria-hidden="true"
      />
      <span className="inline-flex min-w-0 items-center gap-1.5">{children}</span>
      {hasFrames && (
        <motion.span
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
          className="text-muted-foreground/70 group-hover/st-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
          aria-hidden="true"
        >
          <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
        </motion.span>
      )}
    </button>
  );
}

export function StackTraceError({ className }: { className?: string }) {
  const { errorName, message, frames } = useStackTraceCtx();
  return (
    <span className={cn('inline-flex min-w-0 items-baseline gap-1.5 text-xs', className)}>
      <span className="min-w-0 truncate font-normal text-rose-600 dark:text-rose-400">
        {errorName}: {message}
      </span>
      {frames.length > 0 && (
        <span className="text-muted-foreground/75 shrink-0 text-[10.5px] tabular-nums">
          ({frames.length})
        </span>
      )}
    </span>
  );
}

export function StackTraceActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('inline-flex shrink-0 items-center gap-1', className)}>{children}</div>;
}

export function StackTraceInternalToggle({ className }: { className?: string }) {
  const { frames, showInternal, setShowInternal } = useStackTraceCtx();
  const internalCount = frames.filter(
    (f) => f.internal ?? (f.location.startsWith('node:') || f.location.includes('node_modules'))
  ).length;

  if (internalCount === 0) return null;

  return (
    <button
      type="button"
      aria-pressed={showInternal}
      onClick={() => setShowInternal(!showInternal)}
      className={cn(
        'text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.08] inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-[10px] font-normal transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] sm:min-h-6',
        showInternal && 'bg-foreground/[0.05] text-foreground dark:bg-foreground/[0.08]',
        className
      )}
    >
      {showInternal ? (
        <EyeOff className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
      ) : (
        <Eye className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
      )}
      <span>
        {showInternal ? 'Hide' : 'Internal'} ({internalCount})
      </span>
    </button>
  );
}

export function StackTraceCopyButton({ className }: { className?: string }) {
  const { errorName, message, frames } = useStackTraceCtx();
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleCopy = async () => {
    const text = [
      `${errorName}: ${message}`,
      ...frames.map((f) => `    at ${f.fn} (${f.location})`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied stack trace' : 'Copy stack trace'}
      className={cn(
        'text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.08] inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94] sm:h-6 sm:w-6',
        className
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? 'copied' : 'copy'}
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
          {copied ? (
            <Check
              className="h-3 w-3 stroke-[2] text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Copy className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function StackTraceContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId, frames, showInternal } = useStackTraceCtx();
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
  }, [expanded, frames, showInternal, children]);

  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          id={contentId}
          role="region"
          aria-labelledby={triggerId}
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

export function StackTraceFrames({
  onFrameClick,
  className,
}: {
  onFrameClick?: (frame: StackFrame) => void;
  className?: string;
}) {
  const { frames, showInternal } = useStackTraceCtx();
  const prefersReducedMotion = useReducedMotion();

  const visibleFrames = frames.filter((f) => {
    const isInternal =
      f.internal ?? (f.location.startsWith('node:') || f.location.includes('node_modules'));
    return showInternal || !isInternal;
  });

  if (visibleFrames.length === 0) {
    return (
      <p className="text-muted-foreground/75 px-1.5 py-0.5 text-[11px]">
        Only internal runtime frames — toggle Internal to view.
      </p>
    );
  }

  return (
    <ol className={cn('space-y-0.5 font-mono text-[11px]', className)}>
      {visibleFrames.map((frame, i) => {
        const isInternal =
          frame.internal ??
          (frame.location.startsWith('node:') || frame.location.includes('node_modules'));

        const rowInner = (
          <span className="flex w-full min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span
              className={cn(
                'inline-flex min-w-0 items-center gap-1.5 truncate',
                isInternal ? 'text-muted-foreground/70' : 'text-foreground/90'
              )}
            >
              <FileCode2
                className="text-muted-foreground/65 h-3 w-3 shrink-0 stroke-[1.6]"
                aria-hidden="true"
              />
              <span className="truncate">{frame.fn}</span>
            </span>
            <span className="text-muted-foreground/75 shrink-0 text-[10.5px] tabular-nums">
              {frame.location}
            </span>
          </span>
        );

        return (
          <motion.li
            key={`${frame.fn}-${frame.location}-${i}`}
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 3, filter: 'blur(2px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.16,
              delay: prefersReducedMotion ? 0 : Math.min(i * 0.025, 0.15),
              ease: EASE_OUT,
            }}
          >
            {onFrameClick ? (
              <button
                type="button"
                onClick={() => onFrameClick(frame)}
                className="hover:bg-foreground/[0.035] focus-visible:ring-ring dark:hover:bg-foreground/[0.06] flex min-h-8 w-full cursor-pointer items-center rounded-md px-1.5 py-0.5 text-left transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.99] sm:min-h-6"
              >
                {rowInner}
              </button>
            ) : (
              <div className="hover:bg-foreground/[0.03] dark:hover:bg-foreground/[0.05] flex min-h-6 items-center rounded-md px-1.5 py-0.5 transition-colors duration-150">
                {rowInner}
              </div>
            )}
          </motion.li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase                                                               */
/* -------------------------------------------------------------------------- */

export default function StackTraceDemo() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          Runtime Stack Trace · Click frame or toggle internal
        </span>
        {selected && (
          <span className="text-muted-foreground truncate font-mono text-[10px]">{selected}</span>
        )}
      </div>

      <StackTrace
        errorName="TypeError"
        message="Cannot read properties of undefined (reading 'seats')"
        onFrameClick={(frame) => setSelected(frame.location)}
        frames={[
          { fn: 'calculateAnnualDiscount', location: 'lib/pricing.ts:42:18' },
          { fn: 'POST /api/quote', location: 'app/api/quote/route.ts:19:9' },
          { fn: 'processRequest', location: 'node:internal/http:118:5', internal: true },
          { fn: 'runWithAsyncContext', location: 'node_modules/next/server:84:12', internal: true },
        ]}
      />
    </div>
  );
}
