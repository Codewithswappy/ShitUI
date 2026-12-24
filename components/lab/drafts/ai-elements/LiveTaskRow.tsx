'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  FileText,
  Pencil,
  RotateCcw,
  Search,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
  type TraceStatus,
} from './ActivityTrace';
import { ThinkingOrb, type ThinkingOrbState } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type TaskStatus = 'running' | 'done' | 'error';
export type TaskStepKind = 'search' | 'read' | 'edit' | 'command' | 'default';

export interface TaskStep {
  id?: string;
  label: string;
  kind?: TaskStepKind;
  status?: TaskStatus;
  file?: string;
  href?: string;
  detail?: string;
}

function mapToTraceStatus(status?: TaskStatus): TraceStatus | undefined {
  if (status === 'running') return 'running';
  if (status === 'error') return 'error';
  if (status === 'done') return 'complete';
  return undefined;
}

function getOrbStateForKind(kind?: TaskStepKind, explicit?: ThinkingOrbState): ThinkingOrbState {
  if (explicit) return explicit;
  switch (kind) {
    case 'search':
      return 'searching';
    case 'read':
      return 'listening';
    case 'edit':
      return 'shaping';
    case 'command':
      return 'working';
    default:
      return 'solving';
  }
}

interface TaskContextValue {
  status?: TaskStatus;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
  orbState?: ThinkingOrbState;
}

const TaskContext = createContext<TaskContextValue | null>(null);

function useTaskCtx() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('Task subcomponents must be used inside <Task>');
  return ctx;
}

export interface TaskProps {
  /** Convenience title for standalone usage (omit when composing <TaskTrigger> manually). */
  title?: string;
  status?: TaskStatus;
  /** Semantic ThinkingOrb variant while running (e.g. 'searching', 'shaping', 'working'). */
  orbState?: ThinkingOrbState;
  elapsed?: string;
  /** Structured steps discovered as the agent works. */
  steps?: TaskStep[];
  /** Simple string log lines (backward-compatible shorthand). */
  logs?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Auto-open while `status === 'running'` (or `'error'`) and auto-close when `'done'` unless user toggled. */
  autoCollapse?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays a piece of agent work whose steps appear dynamically as it runs.
 * Built on Trace with ResizeObserver-measured height animations so streaming steps never jump.
 */
export function Task({
  title,
  status,
  orbState,
  elapsed,
  steps,
  logs,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  autoCollapse = true,
  children,
  className,
}: TaskProps) {
  const [userExpanded, setUserExpanded] = useState<boolean | undefined>(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();

  const expanded =
    controlledOpen ??
    userExpanded ??
    (autoCollapse ? status === 'running' || status === 'error' : false);

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setUserExpanded(next);
    onOpenChange?.(next);
  };

  const resolvedSteps: TaskStep[] =
    steps ??
    (logs?.map((line, i) => ({
      id: `log-${i}`,
      label: line,
      status: status === 'running' && i === logs.length - 1 ? 'running' : 'done',
    })) ??
      []);

  const hasStandaloneBody = resolvedSteps.length > 0;

  // Plain TraceLine only when no steps/logs prop is passed (static single-line task).
  if (!children && title && steps === undefined && logs === undefined) {
    return (
      <div role="listitem" className={cn('w-full', className)}>
        <TraceLine status={mapToTraceStatus(status)}>
          <TraceIcon status={mapToTraceStatus(status)}>
            {status === 'running' ? (
              <ThinkingOrb state={orbState ?? 'working'} size={15} />
            ) : undefined}
          </TraceIcon>
          <TraceTitle>{title}</TraceTitle>
          {elapsed && <TraceDescription>{elapsed}</TraceDescription>}
        </TraceLine>
      </div>
    );
  }

  return (
    <TaskContext.Provider
      value={{
        status,
        expanded,
        setExpanded,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
        orbState,
      }}
    >
      <motion.div
        role="listitem"
        layout={prefersReducedMotion ? false : 'position'}
        transition={SPRING_SNAPPY}
        className={cn('w-full', className)}
      >
        {children ?? (
          <>
            {title && (
              <TaskTrigger
                title={title}
                status={status}
                orbState={orbState}
                elapsed={elapsed}
                collapsible={hasStandaloneBody}
              />
            )}
            <TaskContent visible={hasStandaloneBody}>
              {resolvedSteps.map((step, i) => (
                <TaskItem
                  key={step.id ?? `${i}-${step.label}`}
                  kind={step.kind}
                  status={step.status}
                  href={step.href}
                  detail={step.detail}
                  file={step.file}
                >
                  {step.label}
                </TaskItem>
              ))}
            </TaskContent>
          </>
        )}
      </motion.div>
    </TaskContext.Provider>
  );
}

export interface TaskTriggerProps {
  title: string;
  status?: TaskStatus;
  orbState?: ThinkingOrbState;
  elapsed?: string;
  collapsible?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function TaskTrigger({
  title,
  status: propStatus,
  orbState: propOrbState,
  elapsed,
  collapsible = true,
  className,
  children,
}: TaskTriggerProps) {
  const { status: ctxStatus, expanded, setExpanded, triggerId, contentId, orbState: ctxOrbState } =
    useTaskCtx();
  const prefersReducedMotion = useReducedMotion();
  const status = propStatus ?? ctxStatus;
  const orbState = propOrbState ?? ctxOrbState ?? 'working';
  const traceStatus = mapToTraceStatus(status);

  const iconKey = status === 'running' ? `running-${orbState}` : (status ?? 'idle');

  return (
    <button
      id={triggerId}
      type="button"
      disabled={!collapsible}
      aria-expanded={collapsible ? expanded : undefined}
      aria-controls={collapsible ? contentId : undefined}
      onClick={() => collapsible && setExpanded(!expanded)}
      className={cn(
        'group/task-trigger -mx-1.5 flex min-h-9 w-[calc(100%+0.75rem)] items-center gap-2 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        collapsible &&
          'cursor-pointer hover:bg-foreground/[0.035] dark:hover:bg-foreground/[0.06] active:scale-[0.985]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      {children ?? (
        <>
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
                {status === 'running' ? (
                  <ThinkingOrb state={orbState} size={15} />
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

          <span
            className={cn(
              'min-w-0 truncate text-xs font-normal transition-colors duration-150',
              traceStatus === 'running' && 'text-muted-foreground',
              traceStatus === 'error' && 'text-rose-600 dark:text-rose-400',
              traceStatus !== 'running' && traceStatus !== 'error' && 'text-foreground'
            )}
          >
            {title}
          </span>

          {elapsed && (
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="text-muted-foreground/80 shrink-0 text-[11px] tabular-nums"
            >
              {elapsed}
            </motion.span>
          )}

          {collapsible && (
            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
              className="text-muted-foreground/70 group-hover/task-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
              aria-hidden="true"
            >
              <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
            </motion.span>
          )}
        </>
      )}
    </button>
  );
}

export function TaskContent({
  children,
  visible = true,
  className,
}: {
  children: React.ReactNode;
  visible?: boolean;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = useTaskCtx();
  const prefersReducedMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  const isOpen = expanded && visible;

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const h = el.getBoundingClientRect().height;
      setMeasuredHeight(h);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, children]);

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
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
              'border-border/70 text-muted-foreground mt-0.5 ml-[7px] border-l py-0.5 pl-3.5',
              className
            )}
          >
            <Trace className="space-y-1">{children}</Trace>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function getDoneStepIcon(kind: TaskStepKind) {
  switch (kind) {
    case 'search':
      return <Search className="h-3.5 w-3.5 stroke-[1.6]" />;
    case 'read':
      return <FileText className="h-3.5 w-3.5 stroke-[1.6]" />;
    case 'edit':
      return <Pencil className="h-3.5 w-3.5 stroke-[1.6]" />;
    case 'command':
      return <TerminalIcon className="h-3.5 w-3.5 stroke-[1.6]" />;
    default:
      return (
        <CheckCircle2 className="h-3.5 w-3.5 stroke-[1.6] text-emerald-600 dark:text-emerald-400" />
      );
  }
}

export interface TaskItemProps {
  kind?: TaskStepKind;
  status?: TaskStatus;
  orbState?: ThinkingOrbState;
  file?: string;
  href?: string;
  detail?: string;
  children: React.ReactNode;
  className?: string;
}

export function TaskItem({
  kind = 'default',
  status = 'done',
  orbState,
  file,
  href,
  detail,
  children,
  className,
}: TaskItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedOrbState = getOrbStateForKind(kind, orbState);
  const iconKey = status === 'running' ? `running-${resolvedOrbState}` : `${status}-${kind}`;

  const rowInner = (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 6, filter: 'blur(3px)' }
      }
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className={cn(
        'flex min-h-6 max-w-full items-center gap-2 text-xs',
        href && 'flex-1',
        className
      )}
    >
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
            {status === 'running' ? (
              <ThinkingOrb state={resolvedOrbState} size={14} />
            ) : status === 'error' ? (
              <AlertCircle
                className="h-3.5 w-3.5 stroke-[1.6] text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : (
              getDoneStepIcon(kind)
            )}
          </motion.span>
        </AnimatePresence>
      </span>

      <span
        className={cn(
          'inline-flex min-w-0 flex-wrap items-center gap-1.5 transition-colors duration-150',
          status === 'running' && 'text-muted-foreground',
          status === 'error' && 'text-rose-600 dark:text-rose-400',
          status === 'done' && 'text-foreground/85'
        )}
      >
        <span>{children}</span>
        {file && <TaskItemFile>{file}</TaskItemFile>}
      </span>

      {detail && (
        <span className="text-muted-foreground/75 ml-auto shrink-0 text-[11px] tabular-nums">
          {detail}
        </span>
      )}
    </motion.div>
  );

  if (href) {
    return (
      <div role="listitem">
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className={cn(
            'group/task-link -mx-1.5 inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left sm:min-h-7',
            '[-webkit-tap-highlight-color:transparent]',
            'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
            'hover:bg-foreground/[0.035] dark:hover:bg-foreground/[0.06] active:scale-[0.985]',
            'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
          )}
        >
          {rowInner}
          <span className="sr-only"> (opens in a new tab)</span>
          <ArrowUpRight
            className="text-muted-foreground/70 group-hover/task-link:text-foreground h-3.5 w-3.5 shrink-0 stroke-[1.6] transition-[transform,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/task-link:translate-x-[1.5px] group-hover/task-link:-translate-y-[1.5px]"
            aria-hidden="true"
          />
        </a>
      </div>
    );
  }

  return <div role="listitem">{rowInner}</div>;
}

export function TaskItemFile({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'border-border/75 bg-foreground/[0.03] text-foreground/85 inline-flex items-center gap-1 rounded-md border-[0.5px] px-1.5 py-0.5 font-mono text-[10.5px] leading-[1.45] transition-[background-color,border-color] duration-150 hover:border-border hover:bg-foreground/[0.055] dark:bg-foreground/[0.05] dark:hover:bg-foreground/[0.08]',
        className
      )}
    >
      <FileCode2 className="text-muted-foreground h-3 w-3 shrink-0 stroke-[1.6]" aria-hidden="true" />
      <span className="max-w-[200px] truncate leading-[1.45]">{children}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Multi-Task Agent Stream, No Outer Card)           */
/* -------------------------------------------------------------------------- */

const TASK_1_STEPS: TaskStep[] = [
  { id: 't1-1', kind: 'search', label: 'Search', file: 'app/page.tsx' },
  {
    id: 't1-2',
    kind: 'read',
    label: 'Read',
    file: 'app/page.tsx',
    href: 'https://nextjs.org/docs/app',
  },
];

const TASK_2_STEPS: TaskStep[] = [
  { id: 't2-1', kind: 'search', label: 'Scan exports in', file: 'app/layout.tsx' },
  { id: 't2-2', kind: 'edit', label: 'Update OpenGraph tags in', file: 'app/page.tsx' },
  { id: 't2-3', kind: 'command', label: 'Verify route types with tsc' },
];

const MAX_STAGE = 6;

export default function TaskDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    if (stage >= MAX_STAGE) return;
    const delay = stage === 0 ? 550 : 750;
    const timer = setTimeout(() => setStage((s) => s + 1), delay);
    return () => clearTimeout(timer);
  }, [stage]);

  const task1Done = stage >= 3;
  const task1VisibleCount = Math.min(stage, TASK_1_STEPS.length);
  const task1Steps: TaskStep[] = TASK_1_STEPS.slice(0, task1VisibleCount).map((s, idx) => ({
    ...s,
    status: !task1Done && idx === task1VisibleCount - 1 ? 'running' : 'done',
  }));
  const task1Orb: ThinkingOrbState =
    task1VisibleCount <= 1 ? 'searching' : 'listening';

  const showTask2 = stage >= 3;
  const task2Done = stage >= 6;
  const task2VisibleCount = showTask2 ? Math.min(stage - 2, TASK_2_STEPS.length) : 0;
  const task2Steps: TaskStep[] = TASK_2_STEPS.slice(0, task2VisibleCount).map((s, idx) => ({
    ...s,
    status: !task2Done && idx === task2VisibleCount - 1 ? 'running' : 'done',
  }));
  const task2Orb: ThinkingOrbState =
    task2VisibleCount <= 1 ? 'searching' : task2VisibleCount === 2 ? 'shaping' : 'working';

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Live Sequential Agent Tasks */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {stage < MAX_STAGE ? 'Streaming agent tasks…' : 'Sequential tasks · Completed'}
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
          <Trace>
            <Task
              title={task1Done ? 'Found the project files' : 'Finding the project files'}
              status={task1Done ? 'done' : 'running'}
              orbState={task1Orb}
              elapsed={task1Done ? '0.8s' : undefined}
              steps={task1Steps}
            />

            <AnimatePresence>
              {showTask2 && (
                <motion.div
                  key="task-2"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, filter: 'blur(3px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
                >
                  <Task
                    title={task2Done ? 'Updated the page metadata' : 'Updating the page metadata'}
                    status={task2Done ? 'done' : 'running'}
                    orbState={task2Orb}
                    elapsed={task2Done ? '1.4s' : undefined}
                    steps={task2Steps}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Trace>
        </LayoutGroup>
      </div>

      {/* 2. Error & Pre-step States */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Error & Initial States
        </span>
        <Trace>
          <Task
            title="Failed to validate edge config"
            status="error"
            steps={[
              { id: 'e1', kind: 'read', label: 'Read', file: 'next.config.ts', status: 'done' },
              {
                id: 'e2',
                kind: 'command',
                label: 'Invalid matcher pattern in middleware',
                status: 'error',
              },
            ]}
          />
          <Task title="Connecting to sandbox environment" status="running" orbState="connecting" />
        </Trace>
      </div>
    </div>
  );
}
