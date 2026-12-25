'use client';

import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleDot,
  ListChecks,
  ListTodo,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trace, TraceIcon, TraceLine, TraceTitle, type TraceStatus } from './ActivityTrace';
import { ThinkingOrb } from './ThinkingOrb';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type QueueTodoStatus = 'pending' | 'in_progress' | 'completed';

export interface QueueItem {
  id: string;
  label: string;
  done?: boolean;
  status?: QueueTodoStatus;
  description?: string;
}

function resolveStatus(item: QueueItem): QueueTodoStatus {
  if (item.status) return item.status;
  return item.done ? 'completed' : 'pending';
}

export interface WriteTodosToolPart {
  type: string;
  state?: string;
  input?: {
    todos?: Array<{
      id?: string;
      content?: string;
      label?: string;
      title?: string;
      status?: QueueTodoStatus;
      description?: string;
    }>;
  };
}

/**
 * Extracts the latest completed `tool-writeTodos` call from AI SDK message parts,
 * skipping calls whose input is still streaming.
 */
export function extractQueueTodos(parts: readonly WriteTodosToolPart[]): QueueItem[] {
  const lastCall = parts
    .filter((part) => part.type === 'tool-writeTodos')
    .filter((part) => part.state !== 'input-streaming')
    .at(-1);

  const raw = lastCall?.input?.todos ?? [];
  return raw.map((todo, idx) => ({
    id: todo.id ?? `todo-${idx}`,
    label: todo.label ?? todo.content ?? todo.title ?? `Task ${idx + 1}`,
    status: todo.status ?? 'pending',
    description: todo.description,
  }));
}

function MorphCount({ value }: { value: number }) {
  const prefersReducedMotion = useReducedMotion();
  const str = String(value);

  if (prefersReducedMotion) {
    return <span className="tabular-nums">{str}</span>;
  }

  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <span className="sr-only">{str}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={str}
          aria-hidden="true"
          initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -5, filter: 'blur(2px)' }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="inline-block"
        >
          {str}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Composable Section Context (TraceCollapsible with ResizeObserver height)   */
/* -------------------------------------------------------------------------- */

interface SectionCtxValue {
  expanded: boolean;
  setExpanded: (next: boolean) => void;
  triggerId: string;
  contentId: string;
}

const SectionCtx = createContext<SectionCtxValue | null>(null);

function useQueueSection() {
  const ctx = useContext(SectionCtx);
  if (!ctx) throw new Error('QueueSection parts must be used inside <QueueSection>');
  return ctx;
}

export interface QueueSectionProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function QueueSection({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: QueueSectionProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const baseId = useId();
  const prefersReducedMotion = useReducedMotion();
  const expanded = controlledOpen ?? internal;

  const setExpanded = (next: boolean) => {
    if (controlledOpen === undefined) setInternal(next);
    onOpenChange?.(next);
  };

  return (
    <SectionCtx.Provider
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
        transition={SPRING_SNAPPY}
        className={cn('w-full', className)}
      >
        {children}
      </motion.div>
    </SectionCtx.Provider>
  );
}

export function QueueSectionTrigger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, setExpanded, triggerId, contentId } = useQueueSection();
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      id={triggerId}
      type="button"
      aria-expanded={expanded}
      aria-controls={contentId}
      onClick={() => setExpanded(!expanded)}
      className={cn(
        'group/q-trigger flex min-h-9 w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-left sm:min-h-7',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        className
      )}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <motion.span
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
        className="text-muted-foreground/70 group-hover/q-trigger:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
        aria-hidden="true"
      >
        <ChevronDown className="h-3.5 w-3.5 stroke-[1.7]" />
      </motion.span>
    </button>
  );
}

export function QueueSectionLabel({
  icon,
  count,
  label,
  className,
}: {
  icon?: React.ReactNode;
  count?: number;
  label: string;
  className?: string;
}) {
  return (
    <TraceLine className={className}>
      {icon && <TraceIcon>{icon}</TraceIcon>}
      <TraceTitle>
        <span className="inline-flex items-baseline gap-1">
          {count !== undefined && <MorphCount value={count} />}
          <span>{label}</span>
        </span>
      </TraceTitle>
    </TraceLine>
  );
}

export function QueueSectionContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { expanded, triggerId, contentId } = useQueueSection();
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

export function QueueList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <Trace className={cn('space-y-1', className)}>{children}</Trace>;
}

/* -------------------------------------------------------------------------- */
/* Queue Item Parts                                                           */
/* -------------------------------------------------------------------------- */

export function QueueItemIndicator({
  status = 'pending',
  streaming = true,
}: {
  status?: QueueTodoStatus;
  streaming?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDone = status === 'completed';
  const key = isDone ? 'done' : `${status}-${streaming}`;

  return (
    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={key}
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
          {isDone ? (
            <CheckCircle2
              className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : status === 'in_progress' && streaming ? (
            <ThinkingOrb state="working" size={14} />
          ) : status === 'in_progress' ? (
            <CircleDot
              className="text-foreground/80 h-3.5 w-3.5 stroke-[1.7]"
              aria-hidden="true"
            />
          ) : (
            <Circle
              className="text-muted-foreground/55 h-3.5 w-3.5 stroke-[1.6]"
              aria-hidden="true"
            />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function QueueItemContent({
  status = 'pending',
  streaming = true,
  children,
  className,
}: {
  status?: QueueTodoStatus;
  streaming?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const isRunning = status === 'in_progress' && streaming;

  return (
    <span className={cn('inline-flex min-w-0 items-center text-xs font-normal', className)}>
      {isRunning ? (
        <TraceTitle status="running">{children}</TraceTitle>
      ) : (
        <span
          className={cn(
            'truncate transition-colors duration-200',
            status === 'completed' && 'text-muted-foreground',
            status === 'pending' && 'text-foreground/90',
            status === 'in_progress' && !streaming && 'text-foreground'
          )}
        >
          {children}
        </span>
      )}
    </span>
  );
}

export function QueueItemDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('text-muted-foreground/90 text-[11.5px] leading-relaxed', className)}>
      {children}
    </p>
  );
}

export function QueueItemActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('ml-auto inline-flex shrink-0 items-center gap-1', className)}>
      {children}
    </span>
  );
}

export function QueueItemAction({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        'text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.08] inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94]',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface QueueItemRowProps {
  status?: QueueTodoStatus;
  streaming?: boolean;
  description?: string;
  onComplete?: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Renders a single todo row.
 * If `description` is present, renders as a collapsible Trace item that expands to reveal it.
 * Otherwise renders as a plain TraceLine (or interactive completion button for pending todos).
 */
export function QueueItemRow({
  status = 'pending',
  streaming = true,
  description,
  onComplete,
  actions,
  children,
  className,
}: QueueItemRowProps) {
  const prefersReducedMotion = useReducedMotion();
  const [descOpen, setDescOpen] = useState(false);
  const traceStatus: TraceStatus | undefined =
    status === 'in_progress' && streaming ? 'running' : undefined;

  if (description) {
    return (
      <QueueSection open={descOpen} onOpenChange={setDescOpen} className={className}>
        <QueueSectionTrigger>
          <TraceLine status={traceStatus}>
            <QueueItemIndicator status={status} streaming={streaming} />
            <QueueItemContent status={status} streaming={streaming}>
              {children}
            </QueueItemContent>
          </TraceLine>
        </QueueSectionTrigger>
        <QueueSectionContent>
          <QueueItemDescription>{description}</QueueItemDescription>
        </QueueSectionContent>
      </QueueSection>
    );
  }

  const content = (
    <span className="flex min-h-6 w-full items-center gap-2 text-xs">
      <QueueItemIndicator status={status} streaming={streaming} />
      <QueueItemContent status={status} streaming={streaming}>
        {children}
      </QueueItemContent>
      {actions}
    </span>
  );

  const canComplete = Boolean(onComplete) && status !== 'completed';

  return (
    <motion.div
      role="listitem"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              height: 0,
              filter: 'blur(2px)',
              transition: {
                height: { duration: 0.18, ease: EASE_OUT },
                opacity: { duration: 0.13, ease: EASE_OUT },
              },
            }
      }
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className={cn('w-full overflow-hidden', className)}
    >
      {canComplete ? (
        <button
          type="button"
          onClick={onComplete}
          className={cn(
            'flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-0.5 text-left sm:min-h-7',
            '[-webkit-tap-highlight-color:transparent]',
            'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
            'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
            'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
          )}
        >
          {content}
        </button>
      ) : (
        <div className="flex min-h-7 w-full items-center px-1.5 py-0.5">{content}</div>
      )}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Root Queue Component (Composable children OR Standalone `items`)           */
/* -------------------------------------------------------------------------- */

export interface QueueProps {
  items?: QueueItem[];
  streaming?: boolean;
  /** Optional handler to mark a pending/in-progress todo as complete. Completed items stay in Completed. */
  onCompleteItem?: (id: string) => void;
  defaultOpenTodo?: boolean;
  defaultOpenCompleted?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function Queue({
  items,
  streaming = true,
  onCompleteItem,
  defaultOpenTodo = true,
  defaultOpenCompleted,
  children,
  className,
}: QueueProps) {
  const [userCompletedOpen, setUserCompletedOpen] = useState<boolean | undefined>(
    defaultOpenCompleted
  );

  if (children) {
    return <Trace className={className}>{children}</Trace>;
  }

  const allItems = items ?? [];
  const todoItems = allItems.filter((i) => resolveStatus(i) !== 'completed');
  const completedItems = allItems.filter((i) => resolveStatus(i) === 'completed');

  // Keep Completed open while todos are still running; close it once all todos finish (unless user toggled it).
  const completedOpen = userCompletedOpen ?? todoItems.length > 0;

  return (
    <LayoutGroup>
      <Trace className={className}>
        {todoItems.length > 0 && (
          <QueueSection defaultOpen={defaultOpenTodo}>
            <QueueSectionTrigger>
              <QueueSectionLabel
                icon={<ListTodo className="h-3.5 w-3.5 stroke-[1.6]" />}
                count={todoItems.length}
                label="to do"
              />
            </QueueSectionTrigger>
            <QueueSectionContent>
              <QueueList>
                <AnimatePresence initial={false}>
                  {todoItems.map((item) => (
                    <QueueItemRow
                      key={item.id}
                      status={resolveStatus(item)}
                      streaming={streaming}
                      description={item.description}
                      onComplete={
                        onCompleteItem && !item.description
                          ? () => onCompleteItem(item.id)
                          : undefined
                      }
                    >
                      {item.label}
                    </QueueItemRow>
                  ))}
                </AnimatePresence>
              </QueueList>
            </QueueSectionContent>
          </QueueSection>
        )}

        {completedItems.length > 0 && (
          <QueueSection open={completedOpen} onOpenChange={setUserCompletedOpen}>
            <QueueSectionTrigger>
              <QueueSectionLabel
                icon={<ListChecks className="h-3.5 w-3.5 stroke-[1.6]" />}
                count={completedItems.length}
                label="completed"
              />
            </QueueSectionTrigger>
            <QueueSectionContent>
              <QueueList>
                <AnimatePresence initial={false}>
                  {completedItems.map((item) => (
                    <QueueItemRow
                      key={item.id}
                      status="completed"
                      streaming={streaming}
                      description={item.description}
                    >
                      {item.label}
                    </QueueItemRow>
                  ))}
                </AnimatePresence>
              </QueueList>
            </QueueSectionContent>
          </QueueSection>
        )}
      </Trace>
    </LayoutGroup>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Agent Queue + Strikethrough + Shimmer)            */
/* -------------------------------------------------------------------------- */

const INITIAL_TODOS: QueueItem[] = [
  { id: '1', label: 'Add a changeset', status: 'in_progress' },
  { id: '2', label: 'Update the registry snapshots', status: 'pending' },
  { id: '3', label: 'Add tests for the combobox', status: 'pending' },
  {
    id: '4',
    label: 'Fix the focus ring on the select trigger',
    status: 'pending',
    description: 'It is clipped by overflow-hidden on the field.',
  },
];

export default function QueueDemo() {
  const [items, setItems] = useState<QueueItem[]>(INITIAL_TODOS);
  const [step, setStep] = useState(0);

  // Sequential progression: start with all 4 in To do, then complete 1 -> 2 -> 3 -> 4.
  useEffect(() => {
    const activeOrder = ['1', '2', '3', '4'];
    if (step >= activeOrder.length) return;

    const currentId = activeOrder[step];
    const nextId = activeOrder[step + 1];

    const timer = setTimeout(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id === currentId) return { ...item, status: 'completed' };
          if (nextId && item.id === nextId) return { ...item, status: 'in_progress' };
          return item;
        })
      );
      setStep((s) => s + 1);
    }, 1050);

    return () => clearTimeout(timer);
  }, [step]);

  const replay = () => {
    setItems(INITIAL_TODOS);
    setStep(0);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 p-2 text-xs">
      {/* 1. Live Sequential Agent Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-[11px] font-medium">
            {step < 4 ? 'Agent working through queue…' : 'All tasks completed'}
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

        <Queue items={items} streaming={step < 4} />
      </div>

      {/* 2. Paused / Stopped Stream State (CircleDot, no shimmer) */}
      <div className="space-y-2">
        <span className="text-muted-foreground block text-[11px] font-medium">
          Stopped Stream · Paused In-Progress
        </span>
        <Queue
          streaming={false}
          items={[
            {
              id: 'p1',
              label: 'Migrate auth middleware to Edge',
              status: 'in_progress',
            },
            {
              id: 'p2',
              label: 'Verify session cookie rotation',
              status: 'pending',
              description: 'Check SameSite=Lax behavior on OAuth callback.',
            },
          ]}
        />
      </div>
    </div>
  );
}
