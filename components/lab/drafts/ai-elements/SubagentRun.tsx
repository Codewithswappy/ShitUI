'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceTitle, type TraceStatus } from './ActivityTrace';
import { CodeBlock, CodeBlockContent } from './CodeBlock';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type SubagentStatus = 'running' | 'done' | 'error';
export type ModelFamily = 'claude' | 'gpt' | 'gemini' | 'auto';

function inferModelFamily(model?: string, explicit?: ModelFamily): ModelFamily {
  if (explicit) return explicit;
  const m = (model ?? '').toLowerCase();
  if (m.includes('claude') || m.includes('sonnet') || m.includes('haiku') || m.includes('opus')) {
    return 'claude';
  }
  if (m.includes('gpt') || m.startsWith('o1') || m.startsWith('o3') || m.startsWith('o4')) {
    return 'gpt';
  }
  if (m.includes('gemini')) {
    return 'gemini';
  }
  return 'auto';
}

/**
 * Compact model-specific mark (Claude starburst, Gemini 4-point star, GPT rosette, or Sparkles).
 */
function ModelMark({ family, className }: { family: ModelFamily; className?: string }) {
  if (family === 'claude') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={cn('h-2.5 w-2.5 shrink-0 text-[#D97757]', className)}
        aria-hidden="true"
      >
        <path
          d="M8 1.2v13.6M1.2 8h13.6M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (family === 'gemini') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="currentColor"
        className={cn('h-2.5 w-2.5 shrink-0 text-[#4285F4]', className)}
        aria-hidden="true"
      >
        <path d="M8 1c.3 3.6 3.4 6.7 7 7-3.6.3-6.7 3.4-7 7-.3-3.6-3.4-6.7-7-7 3.6-.3 6.7-3.4 7-7Z" />
      </svg>
    );
  }
  if (family === 'gpt') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={cn('h-2.5 w-2.5 shrink-0 text-emerald-600 dark:text-emerald-400', className)}
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3.2 1.6" />
        <circle cx="8" cy="8" r="1.8" fill="currentColor" />
      </svg>
    );
  }
  return <Sparkles className={cn('h-2.5 w-2.5 shrink-0 text-muted-foreground', className)} aria-hidden="true" />;
}

const PILL_CLASS =
  'border-border/75 bg-foreground/[0.035] text-foreground/80 transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-border hover:bg-foreground/[0.06] dark:bg-foreground/[0.055] dark:hover:bg-foreground/[0.08]';

function MorphElapsed({ value }: { value: string }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <span className="text-muted-foreground/80 shrink-0 text-[11px] tabular-nums">{value}</span>;
  }
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="text-muted-foreground/80 shrink-0 text-[11px] tabular-nums"
    >
      {value}
    </motion.span>
  );
}

export interface SubagentToolCall {
  id: string;
  title: string;
  status: SubagentStatus;
}

export interface SubagentToolPartStateInput {
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error' | 'output-denied';
  preliminary?: boolean;
  streaming?: boolean;
}

/**
 * Maps AI SDK subagent tool part state (including preliminary streaming yields)
 * to a SubagentStatus.
 */
export function mapSubagentToolState({
  state,
  preliminary,
  streaming = true,
}: SubagentToolPartStateInput): SubagentStatus {
  if (state === 'output-error' || state === 'output-denied') return 'error';
  if (state === 'output-available' && !preliminary) return 'done';
  if (state === 'input-streaming' || state === 'input-available' || (state === 'output-available' && preliminary)) {
    return streaming ? 'running' : 'error';
  }
  return 'done';
}

/* -------------------------------------------------------------------------- */
/* Composable Subagent / Agent Context                                        */
/* -------------------------------------------------------------------------- */

interface SubagentCtxValue {
  status: SubagentStatus;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const SubagentCtx = createContext<SubagentCtxValue | null>(null);

function useSubagentCtx() {
  const ctx = useContext(SubagentCtx);
  if (!ctx) throw new Error('Agent/Subagent subcomponents must be used inside <Subagent>');
  return ctx;
}

export interface SubagentProps {
  /** Display name or action title (e.g. "Ran the research agent"). */
  role?: string;
  title?: string;
  task?: string;
  status?: SubagentStatus;
  model?: string;
  modelFamily?: ModelFamily;
  elapsed?: string;
  toolsUsed?: string[];
  toolCalls?: SubagentToolCall[];
  result?: string;
  outputCode?: { code: string; language?: string };
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays a subagent run with its task instructions, nested tool calls, and final result.
 * Built on Trace with ResizeObserver-measured height animations.
 */
export function Subagent({
  role,
  title,
  task,
  status = 'done',
  model,
  modelFamily,
  elapsed,
  toolsUsed = [],
  toolCalls = [],
  result,
  outputCode,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: SubagentProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const expanded = controlledOpen ?? internalOpen;

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const displayTitle = title ?? role ?? 'Subagent run';

  return (
    <SubagentCtx.Provider
      value={{
        status,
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
              <AgentHeader
                title={displayTitle}
                elapsed={elapsed}
                model={model}
                modelFamily={modelFamily}
              />
              <AgentContent>
                {(task || model || toolsUsed.length > 0) && (
                  <AgentInstructions
                    task={task}
                    model={model}
                    modelFamily={modelFamily}
                    tools={toolsUsed}
                  />
                )}
                {toolCalls.length > 0 && (
                  <AgentTools>
                    {toolCalls.map((tc) => (
                      <AgentTool key={tc.id} status={tc.status}>
                        {tc.title}
                      </AgentTool>
                    ))}
                  </AgentTools>
                )}
                {(result || outputCode) && (
                  <AgentOutput code={outputCode?.code} language={outputCode?.language}>
                    {result}
                  </AgentOutput>
                )}
              </AgentContent>
            </>
          )}
        </motion.div>
      </Trace>
    </SubagentCtx.Provider>
  );
}

export const Agent = Subagent;

export interface AgentHeaderProps {
  title: string;
  elapsed?: string;
  model?: string;
  modelFamily?: ModelFamily;
  className?: string;
}

export function AgentHeader({
  title,
  elapsed,
  model,
  modelFamily,
  className,
}: AgentHeaderProps) {
  const { status, expanded, setExpanded, triggerId, contentId } = useSubagentCtx();
  const prefersReducedMotion = useReducedMotion();
  const traceStatus: TraceStatus =
    status === 'running' ? 'running' : status === 'error' ? 'error' : 'complete';
  const resolvedFamily = model ? inferModelFamily(model, modelFamily) : undefined;

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'group/agent-trigger flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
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
              <ThinkingOrb state="connecting" size={15} />
            ) : status === 'error' ? (
              <AlertCircle
                className="h-3.5 w-3.5 stroke-[1.7] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      <span className="min-w-0 flex-1 truncate">
        {traceStatus === 'running' ? (
          <TraceTitle status="running">{title}</TraceTitle>
        ) : (
          <span
            className={cn(
              'text-xs font-normal transition-colors duration-150',
              traceStatus === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'
            )}
          >
            {title}
          </span>
        )}
      </span>

      {model && resolvedFamily && (
        <span
          className={cn(
            'group/pill hidden shrink-0 items-center gap-1 rounded-full border-[0.5px] px-2 py-[2px] text-[10px] leading-[1.45] font-normal sm:inline-flex',
            PILL_CLASS
          )}
        >
          <ModelMark
            family={resolvedFamily}
            className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/pill:scale-110"
          />
          <span>{model}</span>
        </span>
      )}

      {elapsed && <MorphElapsed value={elapsed} />}

      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
        className="text-muted-foreground/70 group-hover/agent-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
      </motion.span>
    </button>
  );
}

export function AgentContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = useSubagentCtx();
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
              'border-border/70 text-muted-foreground mt-0.5 ml-[11px] flex flex-col gap-2 border-l py-1 pr-1 pl-3.5',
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

export function AgentInstructions({
  task,
  model,
  modelFamily,
  tools = [],
  className,
}: {
  task?: string;
  model?: string;
  modelFamily?: ModelFamily;
  tools?: string[];
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedFamily = model ? inferModelFamily(model, modelFamily) : undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      {task && <p className="text-muted-foreground/95 text-[11.5px] leading-relaxed">{task}</p>}
      {(model || tools.length > 0) && (
        <div className="flex flex-wrap items-center gap-1">
          {model && resolvedFamily && (
            <span
              className={cn(
                'group/pill inline-flex items-center gap-1 rounded-full border-[0.5px] px-2 py-[2px] text-[10px] leading-[1.45] font-normal sm:hidden',
                PILL_CLASS
              )}
            >
              <ModelMark family={resolvedFamily} />
              <span>{model}</span>
            </span>
          )}
          {tools.map((tool, idx) => (
            <motion.span
              key={tool}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.94, y: 3, filter: 'blur(2px)' }
              }
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 0.16,
                delay: prefersReducedMotion ? 0 : Math.min(idx * 0.03, 0.15),
                ease: EASE_OUT,
              }}
              className={cn(
                'group/pill text-muted-foreground inline-flex items-center gap-1 rounded-full border-[0.5px] px-2 py-[2px] font-mono text-[10px] leading-[1.45]',
                PILL_CLASS
              )}
            >
              <Wrench
                className="h-2.5 w-2.5 shrink-0 stroke-[1.6] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/pill:-rotate-12"
                aria-hidden="true"
              />
              <span>{tool}</span>
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}

export function AgentTools({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <Trace className={cn('space-y-1', className)}>{children}</Trace>;
}

export function AgentTool({
  status = 'done',
  children,
  className,
}: {
  status?: SubagentStatus;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      role="listitem"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className={cn('flex min-h-6 w-full items-center gap-2 text-xs', className)}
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
              <ThinkingOrb state="working" size={14} />
            ) : status === 'error' ? (
              <AlertCircle
                className="h-3.5 w-3.5 stroke-[1.6] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      {status === 'running' ? (
        <TraceTitle status="running">{children}</TraceTitle>
      ) : (
        <span
          className={cn(
            'min-w-0 truncate transition-colors duration-150',
            status === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-foreground/85'
          )}
        >
          {children}
        </span>
      )}
    </motion.div>
  );
}

export function AgentOutput({
  code,
  language = 'json',
  children,
  className,
}: {
  code?: string;
  language?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className={cn('space-y-1.5', className)}
    >
      {children && (
        <p className="text-foreground/90 text-xs leading-relaxed">{children}</p>
      )}
      {code && (
        <CodeBlock code={code} language={language} size="sm">
          <CodeBlockContent>{code}</CodeBlockContent>
        </CodeBlock>
      )}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Subagent Stream + Details + Error States)               */
/* -------------------------------------------------------------------------- */

const LIVE_TOOLS: Omit<SubagentToolCall, 'status'>[] = [
  { id: 'tc1', title: 'Ran grep -rn webhookSecret src' },
  { id: 'tc2', title: 'Read src/webhooks/verify.ts' },
  { id: 'tc3', title: 'Checked replay window config' },
];

export default function SubagentDemo() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage >= 4) return;
    const timer = setTimeout(() => setStage((s) => s + 1), stage === 0 ? 550 : 750);
    return () => clearTimeout(timer);
  }, [stage]);

  const isRunning = stage < 4;
  const visibleCount = Math.min(stage, LIVE_TOOLS.length);
  const liveCalls: SubagentToolCall[] = LIVE_TOOLS.slice(0, visibleCount).map((t, idx) => ({
    ...t,
    status: isRunning && idx === visibleCount - 1 ? 'running' : 'done',
  }));

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Live Subagent Run */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {isRunning ? 'Subagent streaming…' : 'Subagent finished'}
          </span>
          <button
            type="button"
            onClick={() => setStage(0)}
            className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
          >
            <RotateCcw
              className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
              aria-hidden="true"
            />
            <span>Replay</span>
          </button>
        </div>

        <LayoutGroup>
          <Subagent
            title={isRunning ? 'Running the research agent' : 'Ran the research agent'}
            status={isRunning ? 'running' : 'done'}
            elapsed={isRunning ? undefined : '1.8s'}
            defaultOpen
            toolCalls={liveCalls}
            result={
              isRunning
                ? undefined
                : 'Signatures are verified with HMAC-SHA256 using a 5-minute replay window.'
            }
          />
        </LayoutGroup>
      </div>

      {/* 2. Details, Model & Tool Badges + CodeBlock Output + Error State */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Details, Structured Output & Error
        </span>

        <Subagent
          title="Ran the schema inspector agent"
          model="claude-sonnet-4-5"
          elapsed="2.4s"
          task="Inspect webhook payload schema and return active event types."
          toolsUsed={['grep', 'read_file']}
          toolCalls={[
            { id: 's1', title: 'Read src/webhooks/schema.ts', status: 'done' },
          ]}
          outputCode={{
            language: 'json',
            code: `{
  "events": ["invoice.paid", "seat.updated"],
  "signatureHeader": "x-webhook-signature"
}`,
          }}
        />

        <Subagent
          title="Failed to run security audit agent"
          status="error"
          elapsed="0.5s"
          toolCalls={[
            { id: 'e1', title: 'Permission denied reading .env.production', status: 'error' },
          ]}
        />
      </div>
    </div>
  );
}
