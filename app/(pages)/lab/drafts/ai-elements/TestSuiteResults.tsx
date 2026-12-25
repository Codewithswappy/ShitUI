'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  CircleDashed,
  FileCode2,
  FlaskConical,
  RotateCcw,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceTitle } from './ActivityTrace';
import { CodeBlock, CodeBlockContent, CodeBlockLine } from './CodeBlock';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type TestCaseStatus = 'passed' | 'failed' | 'skipped' | 'running';

export interface TestCaseResult {
  id: string;
  name: string;
  status: TestCaseStatus;
  durationMs?: number;
  error?: string;
  stack?: string;
}

export interface TestSuiteResult {
  id: string;
  file: string;
  cases: TestCaseResult[];
}

export interface TestSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs?: number;
}

function computeSummary(suites: readonly TestSuiteResult[]): TestSummary {
  const all = suites.flatMap((s) => s.cases);
  const passed = all.filter((c) => c.status === 'passed').length;
  const failed = all.filter((c) => c.status === 'failed').length;
  const skipped = all.filter((c) => c.status === 'skipped').length;
  const durationMs = all.reduce((acc, c) => acc + (c.durationMs ?? 0), 0);
  return { total: all.length, passed, failed, skipped, durationMs };
}

function formatSummaryLabel(summary: TestSummary, isStreaming: boolean): string {
  if (isStreaming) return `Running ${summary.total} ${summary.total === 1 ? 'test' : 'tests'}…`;
  const parts = [`Ran ${summary.total} ${summary.total === 1 ? 'test' : 'tests'}`];
  if (summary.failed > 0) parts.push(`${summary.failed} failed`);
  if (summary.skipped > 0) parts.push(`${summary.skipped} skipped`);
  return parts.join(', ');
}

function formatSuiteLabel(suite: TestSuiteResult): string {
  const total = suite.cases.length;
  const failed = suite.cases.filter((c) => c.status === 'failed').length;
  const skipped = suite.cases.filter((c) => c.status === 'skipped').length;
  const parts = [`${suite.file}, ${total} ${total === 1 ? 'test' : 'tests'}`];
  if (failed > 0) parts.push(`${failed} failed`);
  if (skipped > 0) parts.push(`${skipped} skipped`);
  return parts.join(', ');
}

/* -------------------------------------------------------------------------- */
/* Shared Measured Collapsible Helper (Zero Layout Jump)                      */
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
/* TestResults Root & Context                                                 */
/* -------------------------------------------------------------------------- */

interface TestResultsCtxValue {
  summary: TestSummary;
  isStreaming: boolean;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const TestResultsCtx = createContext<TestResultsCtxValue | null>(null);

function useTestResultsCtx() {
  const ctx = useContext(TestResultsCtx);
  if (!ctx) throw new Error('TestResults subcomponents must be used inside <TestResults>');
  return ctx;
}

export interface TestResultsProps {
  suites?: TestSuiteResult[];
  summary?: TestSummary;
  isStreaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays a test run by the agent with collapsible suites, test cases, and failure output.
 * Built on Trace + CodeBlock; opens automatically when failures exist or while streaming.
 */
export function TestResults({
  suites = [],
  summary: explicitSummary,
  isStreaming = false,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  children,
  className,
}: TestResultsProps) {
  const summary = explicitSummary ?? computeSummary(suites);
  const [userExpanded, setUserExpanded] = useState<boolean | undefined>(defaultOpen);
  const baseId = useId();

  const expanded =
    controlledOpen ?? userExpanded ?? (isStreaming || summary.failed > 0);

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setUserExpanded(next);
    onOpenChange?.(next);
  };

  return (
    <TestResultsCtx.Provider
      value={{
        summary,
        isStreaming,
        expanded,
        setExpanded,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <Trace className={className}>
        <div role="listitem" className="w-full">
          {children ?? (
            <>
              <TestResultsHeader>
                <TestResultsSummary />
                {!isStreaming && summary.durationMs !== undefined && summary.durationMs > 0 && (
                  <TestResultsDuration>{summary.durationMs}ms</TestResultsDuration>
                )}
              </TestResultsHeader>
              <TestResultsContent>
                <Trace className="space-y-1">
                  {suites.map((suite) => (
                    <TestSuite key={suite.id} suite={suite} isStreaming={isStreaming} />
                  ))}
                </Trace>
              </TestResultsContent>
            </>
          )}
        </div>
      </Trace>
    </TestResultsCtx.Provider>
  );
}

export function TestResultsHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { summary, isStreaming, expanded, setExpanded, triggerId, contentId } = useTestResultsCtx();
  const prefersReducedMotion = useReducedMotion();
  const hasError = summary.failed > 0;

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'group/tr-trigger inline-flex min-h-9 w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={isStreaming ? 'running' : hasError ? 'error' : 'done'}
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
            {isStreaming ? (
              <ThinkingOrb state="working" size={15} />
            ) : (
              <FlaskConical
                className={cn(
                  'h-3.5 w-3.5 stroke-[1.7]',
                  hasError
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                )}
                aria-hidden="true"
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      <span className="inline-flex min-w-0 items-center gap-2">{children}</span>

      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
        className="text-muted-foreground/70 group-hover/tr-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
      </motion.span>
    </button>
  );
}

export function TestResultsSummary({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { summary, isStreaming } = useTestResultsCtx();
  const hasError = summary.failed > 0;
  const label = children ?? formatSummaryLabel(summary, isStreaming);

  if (isStreaming) {
    return (
      <TraceTitle status="running" className={className}>
        {label}
      </TraceTitle>
    );
  }

  return (
    <span
      className={cn(
        'min-w-0 truncate text-xs font-normal transition-colors duration-150',
        hasError ? 'text-rose-600 dark:text-rose-400' : 'text-foreground',
        className
      )}
    >
      {label}
    </span>
  );
}

export function TestResultsDuration({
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

export function TestResultsProgress({ className }: { className?: string }) {
  const { summary } = useTestResultsCtx();
  const prefersReducedMotion = useReducedMotion();
  const pct = summary.total > 0 ? Math.round((summary.passed / summary.total) * 100) : 0;

  return (
    <div
      role="progressbar"
      aria-label="Tests passed"
      aria-valuemin={0}
      aria-valuemax={summary.total}
      aria-valuenow={summary.passed}
      className={cn('bg-muted h-1 w-full max-w-[260px] overflow-hidden rounded-full', className)}
    >
      <motion.div
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT }}
        className={cn(
          'h-full rounded-full',
          summary.failed > 0 ? 'bg-rose-500' : 'bg-emerald-500'
        )}
      />
    </div>
  );
}

export function TestResultsContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = useTestResultsCtx();
  return (
    <MeasuredCollapse open={expanded} id={contentId} labelledBy={triggerId} className={className}>
      {children}
    </MeasuredCollapse>
  );
}

/* -------------------------------------------------------------------------- */
/* TestSuite & Test Case Parts                                                */
/* -------------------------------------------------------------------------- */

export interface TestSuiteProps {
  suite: TestSuiteResult;
  isStreaming?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

export function TestSuite({
  suite,
  isStreaming = false,
  defaultOpen,
  className,
}: TestSuiteProps) {
  const failedCount = suite.cases.filter((c) => c.status === 'failed').length;
  const [userOpen, setUserOpen] = useState<boolean | undefined>(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();

  const isOpen = userOpen ?? (failedCount > 0 || (isStreaming && suite.cases.some((c) => c.status === 'running')));

  return (
    <div role="listitem" className={cn('w-full', className)}>
      <button
        id={`${baseId}-trigger`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${baseId}-content`}
        onClick={() => setUserOpen(!isOpen)}
        className={cn(
          'group/ts-trigger inline-flex min-h-9 w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
          'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
        )}
      >
        <FileCode2
          className={cn(
            'h-3.5 w-3.5 shrink-0 stroke-[1.6]',
            failedCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-muted-foreground'
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            'min-w-0 truncate text-xs font-normal',
            failedCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-foreground/90'
          )}
        >
          {formatSuiteLabel(suite)}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
          className="text-muted-foreground/70 group-hover/ts-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
          aria-hidden="true"
        >
          <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
        </motion.span>
      </button>

      <MeasuredCollapse open={isOpen} id={`${baseId}-content`} labelledBy={`${baseId}-trigger`}>
        <Trace className="space-y-1">
          {suite.cases.map((tc) => (
            <Test key={tc.id} test={tc} />
          ))}
        </Trace>
      </MeasuredCollapse>
    </div>
  );
}

export function Test({
  test,
  defaultOpen,
  className,
}: {
  test: TestCaseResult;
  defaultOpen?: boolean;
  className?: string;
}) {
  const hasErrorBlock = Boolean(test.error || test.stack);
  const [userOpen, setUserOpen] = useState<boolean | undefined>(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();

  const isOpen = userOpen ?? test.status === 'failed';

  const statusIcon = (
    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={test.status}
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
          {test.status === 'running' ? (
            <ThinkingOrb state="working" size={14} />
          ) : test.status === 'failed' ? (
            <X className="h-3.5 w-3.5 stroke-[1.8] text-rose-600 dark:text-rose-400" aria-hidden="true" />
          ) : test.status === 'skipped' ? (
            <CircleDashed className="text-muted-foreground/70 h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
          ) : (
            <Check className="text-muted-foreground/85 h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );

  const label = (
    <>
      {test.status === 'running' ? (
        <TraceTitle status="running">{test.name}</TraceTitle>
      ) : (
        <span
          className={cn(
            'min-w-0 truncate text-xs font-normal',
            test.status === 'failed'
              ? 'text-rose-600 dark:text-rose-400'
              : test.status === 'skipped'
                ? 'text-muted-foreground/75'
                : 'text-muted-foreground'
          )}
        >
          {test.status === 'skipped' ? `Skipped ${test.name}` : test.name}
        </span>
      )}
      {test.durationMs !== undefined && test.status !== 'skipped' && test.status !== 'running' && (
        <span className="text-muted-foreground/65 shrink-0 text-[10.5px] tabular-nums">
          {test.durationMs}ms
        </span>
      )}
    </>
  );

  if (!hasErrorBlock) {
    return (
      <motion.div
        role="listitem"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 4, filter: 'blur(2px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        className={cn('flex min-h-6 w-full items-center gap-2 px-1.5 py-0.5', className)}
      >
        {statusIcon}
        {label}
      </motion.div>
    );
  }

  return (
    <div role="listitem" className={cn('w-full', className)}>
      <button
        id={`${baseId}-trigger`}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${baseId}-content`}
        onClick={() => setUserOpen(!isOpen)}
        className={cn(
          'group/tc-trigger inline-flex min-h-9 w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-0.5 text-left sm:min-h-7',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
          'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
        )}
      >
        {statusIcon}
        {label}
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
          className="text-muted-foreground/70 group-hover/tc-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
          aria-hidden="true"
        >
          <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
        </motion.span>
      </button>

      <MeasuredCollapse open={isOpen} id={`${baseId}-content`} labelledBy={`${baseId}-trigger`}>
        <TestError message={test.error} stack={test.stack} />
      </MeasuredCollapse>
    </div>
  );
}

export function TestError({
  message,
  stack,
  className,
}: {
  message?: string;
  stack?: string;
  className?: string;
}) {
  const text = [message, stack].filter(Boolean).join('\n\n');
  if (!text) return null;

  return (
    <div className={cn('w-fit min-w-0 max-w-[min(340px,100%)]', className)}>
      <CodeBlock code={text} language="text" size="sm">
        <CodeBlockContent
          wrap
          highlight={false}
          className="text-foreground/85 max-h-56 px-2.5 py-2 text-[11px] leading-[1.45] font-normal"
        >
          {text.split('\n').map((line, i) => (
            <CodeBlockLine key={i}>{line || ' '}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Checkout Run + Multi-Suite with Skipped Tests)          */
/* -------------------------------------------------------------------------- */

const CHECKOUT_SUITES: TestSuiteResult[] = [
  {
    id: 'cart',
    file: 'cart.test.ts',
    cases: [
      { id: 'c1', name: 'adds an item', status: 'passed', durationMs: 12 },
      { id: 'c2', name: 'removes an item', status: 'passed', durationMs: 9 },
      { id: 'c3', name: 'applies a discount code', status: 'passed', durationMs: 15 },
    ],
  },
  {
    id: 'payment',
    file: 'payment.test.ts',
    cases: [
      { id: 'p1', name: 'charges the saved card', status: 'passed', durationMs: 24 },
      {
        id: 'p2',
        name: 'retries a declined card',
        status: 'failed',
        durationMs: 41,
        error: 'Expected 2 charge attempts, received 1',
        stack: '  at Object.<anonymous> (src/payment.test.ts:58:22)',
      },
    ],
  },
];

const MULTI_SUITES: TestSuiteResult[] = [
  {
    id: 'auth',
    file: 'auth.test.ts',
    cases: [
      { id: 'a1', name: 'signs session cookie', status: 'passed', durationMs: 11 },
      { id: 'a2', name: 'rotates refresh token', status: 'passed', durationMs: 18 },
      { id: 'a3', name: 'rejects expired token', status: 'passed', durationMs: 8 },
    ],
  },
  {
    id: 'user-api',
    file: 'user-api.test.ts',
    cases: [
      { id: 'u1', name: 'creates a user', status: 'passed', durationMs: 19 },
      {
        id: 'u2',
        name: 'updates a user profile',
        status: 'failed',
        durationMs: 32,
        error: 'Expected status 200, received 500',
      },
      { id: 'u3', name: 'deletes a user', status: 'skipped' },
    ],
  },
];

export default function TestResultsDemo() {
  const [stage, setStage] = useState(5);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (stage >= 5) return;
    const timer = setTimeout(() => setStage((s) => s + 1), 550);
    return () => clearTimeout(timer);
  }, [stage, runId]);

  const isStreaming = stage < 5;
  const liveSuites: TestSuiteResult[] = CHECKOUT_SUITES.map((suite, sIdx) => ({
    ...suite,
    cases: suite.cases
      .map((tc, cIdx): TestCaseResult => {
        const flatIdx = sIdx === 0 ? cIdx : 3 + cIdx;
        if (flatIdx < stage) return tc;
        return { ...tc, status: 'running', error: undefined, stack: undefined };
      })
      .filter((_, cIdx) => (sIdx === 0 ? cIdx : 3 + cIdx) <= stage),
  })).filter((s) => s.cases.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Live Test Run */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {isStreaming ? 'Running checkout tests…' : 'Test run complete'}
          </span>
          <button
            type="button"
            onClick={() => {
              setRunId((r) => r + 1);
              setStage(0);
            }}
            className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
          >
            <RotateCcw
              className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
              aria-hidden="true"
            />
            <span>Replay</span>
          </button>
        </div>

        <TestResults key={`live-${runId}`} suites={liveSuites} isStreaming={isStreaming} />
      </div>

      {/* 2. Suites with Passed, Failed & Skipped */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Suites · Passed, Failed & Skipped
        </span>
        <TestResults suites={MULTI_SUITES} defaultOpen />
      </div>
    </div>
  );
}
