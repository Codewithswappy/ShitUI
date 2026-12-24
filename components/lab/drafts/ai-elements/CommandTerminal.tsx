'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  RotateCcw,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceTitle, type TraceStatus } from './ActivityTrace';
import { CodeBlock, CodeBlockContent, CodeBlockLine } from './CodeBlock';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type TerminalStatusType = 'running' | 'done' | 'error';

export interface DataTerminalPart {
  type: string;
  id?: string;
  data?: {
    output?: string;
  };
}

/**
 * AI SDK helper: reads the streamed `data-terminal` output matching `toolCallId`.
 */
export function getTerminalOutput(parts: readonly DataTerminalPart[], toolCallId: string): string {
  for (const part of parts) {
    if (part.type === 'data-terminal' && part.id === toolCallId) {
      return part.data?.output ?? '';
    }
  }
  return '';
}

function normalizeOutput(output?: string | string[]): string {
  if (!output) return '';
  return Array.isArray(output) ? output.join('\n') : output;
}

/* -------------------------------------------------------------------------- */
/* Composable Terminal Context                                                */
/* -------------------------------------------------------------------------- */

interface TerminalCtxValue {
  outputText: string;
  status: TerminalStatusType;
  isStreaming: boolean;
  autoScroll: boolean;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  hasOutput: boolean;
  triggerId: string;
  contentId: string;
  onClear?: () => void;
}

const TerminalCtx = createContext<TerminalCtxValue | null>(null);

function useTerminalCtx() {
  const ctx = useContext(TerminalCtx);
  if (!ctx) throw new Error('Terminal subcomponents must be used inside <Terminal>');
  return ctx;
}

export interface TerminalProps {
  command?: string;
  output?: string | string[];
  exitCode?: number;
  isStreaming?: boolean;
  autoScroll?: boolean;
  /** Auto-collapse once streaming finishes with exitCode 0 (user click still wins). */
  autoCollapse?: boolean;
  elapsed?: string;
  onClear?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays a shell command the agent runs, with streaming output underneath.
 * Built on Trace + CodeBlock; opens automatically when first output arrives while streaming.
 */
export function Terminal({
  command = 'pnpm build',
  output,
  exitCode = 0,
  isStreaming = false,
  autoScroll = true,
  autoCollapse = false,
  elapsed,
  onClear,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  children,
  className,
}: TerminalProps) {
  const [userExpanded, setUserExpanded] = useState<boolean | undefined>(defaultOpen);
  const [autoOpenedOnOutput, setAutoOpenedOnOutput] = useState(false);
  const baseId = useId();

  const outputText = normalizeOutput(output);
  const hasOutput = outputText.length > 0;
  const status: TerminalStatusType = isStreaming ? 'running' : exitCode !== 0 ? 'error' : 'done';

  // Open once first output arrives while streaming; auto-collapse when done if `autoCollapse` is true
  useEffect(() => {
    if (isStreaming && hasOutput) {
      setAutoOpenedOnOutput(true);
    } else if (!isStreaming) {
      if (!hasOutput || autoCollapse) {
        setAutoOpenedOnOutput(false);
      }
    }
  }, [isStreaming, hasOutput, autoCollapse]);

  const expanded =
    controlledOpen ?? userExpanded ?? (autoOpenedOnOutput || status === 'error');

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setUserExpanded(next);
    onOpenChange?.(next);
  };

  const defaultTitle =
    status === 'running'
      ? `Running ${command}`
      : status === 'error'
        ? `${command} exited with code ${exitCode}`
        : `Ran ${command}`;

  return (
    <TerminalCtx.Provider
      value={{
        outputText,
        status,
        isStreaming,
        autoScroll,
        expanded,
        setExpanded,
        hasOutput,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
        onClear,
      }}
    >
      <Trace className={className}>
        <div role="listitem" className="w-full">
          {children ?? (
            <>
              <TerminalHeader>
                <TerminalTitle>{defaultTitle}</TerminalTitle>
                {elapsed && (
                  <motion.span
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="text-muted-foreground/80 shrink-0 text-[11px] tabular-nums"
                  >
                    {elapsed}
                  </motion.span>
                )}
              </TerminalHeader>
              <TerminalContent />
            </>
          )}
        </div>
      </Trace>
    </TerminalCtx.Provider>
  );
}

export function TerminalHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { status, expanded, setExpanded, hasOutput, triggerId, contentId } = useTerminalCtx();
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      id={triggerId}
      type="button"
      disabled={!hasOutput}
      aria-expanded={hasOutput ? expanded : undefined}
      aria-controls={hasOutput ? contentId : undefined}
      onClick={() => hasOutput && setExpanded(!expanded)}
      className={cn(
        'group/term-trigger inline-flex min-h-9 w-fit max-w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        hasOutput &&
          'cursor-pointer hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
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
            {status === 'running' ? (
              <ThinkingOrb state="working" size={15} />
            ) : status === 'error' ? (
              <AlertCircle
                className="h-3.5 w-3.5 stroke-[1.7] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : (
              <TerminalIcon
                className="text-muted-foreground h-3.5 w-3.5 stroke-[1.7]"
                aria-hidden="true"
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      <span className="inline-flex min-w-0 items-center gap-2">{children}</span>

      {hasOutput && (
        <motion.span
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
          className="text-muted-foreground/70 group-hover/term-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
          aria-hidden="true"
        >
          <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
        </motion.span>
      )}
    </button>
  );
}

export function TerminalTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { status } = useTerminalCtx();
  const traceStatus: TraceStatus =
    status === 'running' ? 'running' : status === 'error' ? 'error' : 'complete';

  if (traceStatus === 'running') {
    return (
      <TraceTitle status="running" className={className}>
        {children}
      </TraceTitle>
    );
  }

  return (
    <span
      className={cn(
        'min-w-0 truncate text-xs font-normal transition-colors duration-150',
        traceStatus === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-foreground',
        className
      )}
    >
      {children}
    </span>
  );
}

export function TerminalStatus({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { status } = useTerminalCtx();
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 text-[10.5px] font-normal tabular-nums',
        status === 'error'
          ? 'text-rose-600 dark:text-rose-400'
          : status === 'running'
            ? 'text-muted-foreground'
            : 'text-emerald-600 dark:text-emerald-400',
        className
      )}
    >
      {children ?? (status === 'running' ? 'Running' : status === 'error' ? 'Failed' : 'Done')}
    </span>
  );
}

export function TerminalActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex shrink-0 items-center gap-0.5', className)}>{children}</div>;
}

export function TerminalCopyButton({ className }: { className?: string }) {
  const { outputText } = useTerminalCtx();
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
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
      aria-label={copied ? 'Copied output' : 'Copy output'}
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
            <Check className="h-3 w-3 stroke-[2] text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function TerminalClearButton({ className }: { className?: string }) {
  const { onClear } = useTerminalCtx();
  if (!onClear) return null;

  return (
    <button
      type="button"
      onClick={onClear}
      aria-label="Clear output"
      className={cn(
        'text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.08] inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94] sm:h-6 sm:w-6',
        className
      )}
    >
      <Trash2 className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
    </button>
  );
}

export function TerminalContent({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const { outputText, status, expanded, hasOutput, autoScroll, triggerId, contentId, onClear } =
    useTerminalCtx();
  const prefersReducedMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  const isOpen = expanded && (hasOutput || Boolean(children));

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => setMeasuredHeight(el.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, outputText, children]);

  useEffect(() => {
    if (!autoScroll || !isOpen) return;
    const pre = innerRef.current?.querySelector('pre');
    if (pre) pre.scrollTop = pre.scrollHeight;
  }, [autoScroll, isOpen, outputText]);

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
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
            {children ?? (
              <div className="group/term-block relative w-fit min-w-0 max-w-[min(340px,100%)]">
                <CodeBlock
                  code={outputText}
                  language="bash"
                  size="sm"
                  variant="default"
                >
                  <CodeBlockContent
                    wrap
                    highlight={false}
                    className="text-foreground/85 max-h-56 px-2.5 py-2 pr-8 text-[11px] leading-[1.45] font-normal"
                  >
                    {outputText.split('\n').map((line, i) => (
                      <motion.span
                        key={i}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 3, filter: 'blur(2px)' }
                        }
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="block"
                      >
                        <CodeBlockLine>{line || ' '}</CodeBlockLine>
                      </motion.span>
                    ))}
                  </CodeBlockContent>
                </CodeBlock>

                <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-0.5 opacity-85 transition-opacity duration-150 group-hover/term-block:opacity-100 focus-within:opacity-100">
                  <TerminalCopyButton />
                  {onClear && <TerminalClearButton />}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Multi-Command Stream + Exit Code Error)           */
/* -------------------------------------------------------------------------- */

const LINT_LINES = ['> eslint .', '✓ 0 warnings, 0 errors'];
const TEST_LINES = ['> vitest run', '✓ 7 tests passed (38ms)'];
const BUILD_LINES = [
  '> next build',
  '▲ Next.js 16.0.0 (Turbopack)',
  'Creating an optimized production build...',
  '✓ Compiled successfully in 1.4s',
  '✓ Generating static pages (12/12)',
];

const ERROR_LINES = [
  '> eslint .',
  'app/api/webhook/route.ts:18:7',
  "Error: 'signature' is assigned a value but never used. (@typescript-eslint/no-unused-vars)",
];

// Timeline:
// 0..2: lint running (0 -> 2 lines)
// 3..5: lint done (collapsed), test running (0 -> 2 lines)
// 6..11: test done (collapsed), build running (0 -> 5 lines)
// 12: all done (build stays open)
const MAX_STAGE = 12;

export default function TerminalDemo() {
  const [stage, setStage] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (stage >= MAX_STAGE) return;
    const delay = stage === 0 || stage === 3 || stage === 6 ? 450 : 480;
    const timer = setTimeout(() => setStage((s) => s + 1), delay);
    return () => clearTimeout(timer);
  }, [stage, runId]);

  const lintStreaming = stage < 3;
  const lintOutput = LINT_LINES.slice(0, Math.min(stage, LINT_LINES.length)).join('\n');

  const showTest = stage >= 3;
  const testStreaming = stage >= 3 && stage < 6;
  const testOutput = showTest
    ? TEST_LINES.slice(0, Math.min(stage - 3, TEST_LINES.length)).join('\n')
    : '';

  const showBuild = stage >= 6;
  const buildStreaming = stage >= 6 && stage < 12;
  const buildOutput = showBuild
    ? BUILD_LINES.slice(0, Math.min(stage - 6, BUILD_LINES.length)).join('\n')
    : '';

  const errorStreaming = stage < 3;
  const errorOutput = ERROR_LINES.slice(0, Math.min(stage + 1, ERROR_LINES.length)).join('\n');

  const allDone = stage >= MAX_STAGE;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Sequential Multi-Command Trace */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {allDone ? 'Checks & build complete' : 'Running commands…'}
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

        <Trace key={`seq-${runId}`}>
          <Terminal
            command="pnpm lint"
            output={lintOutput}
            isStreaming={lintStreaming}
            autoCollapse
            elapsed={lintStreaming ? undefined : '0.6s'}
          />

          {showTest && (
            <Terminal
              command="pnpm test"
              output={testOutput}
              isStreaming={testStreaming}
              autoCollapse
              elapsed={testStreaming ? undefined : '1.1s'}
            />
          )}

          {showBuild && (
            <Terminal
              command="pnpm build"
              output={buildOutput}
              isStreaming={buildStreaming}
              elapsed={buildStreaming ? undefined : '1.9s'}
            />
          )}
        </Trace>
      </div>

      {/* 2. Non-Zero Exit Code (Error State, same streaming & open behavior) */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Non-Zero Exit Code · Error State
        </span>
        <Trace key={`err-${runId}`}>
          <Terminal
            command="pnpm lint"
            isStreaming={errorStreaming}
            exitCode={1}
            elapsed={errorStreaming ? undefined : '0.7s'}
            output={errorOutput}
          />
        </Trace>
      </div>
    </div>
  );
}
