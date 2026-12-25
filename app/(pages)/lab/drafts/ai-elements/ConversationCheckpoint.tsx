'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bookmark, Check, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Marker, MarkerContent, MarkerIcon } from './Marker';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;

export type CheckpointVariant = 'inline' | 'pill';

export interface DataCheckpointPart {
  type: string;
  id?: string;
  data?: {
    label?: string;
    timestamp?: string;
  };
}

/**
 * Extracts a `data-checkpoint` part from an AI SDK assistant message's parts.
 */
export function extractCheckpointData(parts: readonly DataCheckpointPart[]) {
  return parts.find((part) => part.type === 'data-checkpoint')?.data ?? null;
}

/**
 * AI SDK helper: keeps messages up to and including `messageId` and drops every turn after it.
 */
export function restoreMessagesAtCheckpoint<T extends { id: string }>(
  messages: readonly T[],
  messageId: string
): T[] {
  const index = messages.findIndex((m) => m.id === messageId);
  if (index === -1) return [...messages];
  return messages.slice(0, index + 1);
}

/* -------------------------------------------------------------------------- */
/* Composable Checkpoint Parts (Marker + Button pattern)                      */
/* -------------------------------------------------------------------------- */

export function CheckpointIcon({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <MarkerIcon className={className}>
      {children ?? <Bookmark className="h-3 w-3 stroke-[1.7]" />}
    </MarkerIcon>
  );
}

export interface CheckpointTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  restored?: boolean;
  tooltip?: string;
  onRestore?: () => void;
}

export function CheckpointTrigger({
  restored: controlledRestored,
  tooltip = 'Restore conversation to this checkpoint',
  onRestore,
  onClick,
  children,
  className,
  ...props
}: CheckpointTriggerProps) {
  const [internalRestored, setInternalRestored] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const isRestored = controlledRestored ?? internalRestored;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    onRestore?.();
    if (controlledRestored === undefined) {
      setInternalRestored(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setInternalRestored(false), 1600);
    }
  };

  return (
    <button
      type="button"
      title={tooltip}
      aria-label={props['aria-label'] ?? (isRestored ? 'Restored checkpoint' : tooltip)}
      onClick={handleClick}
      className={cn(
        'group/cp-btn border-neutral-300/80 bg-neutral-200 text-neutral-800 inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md border-[0.5px] px-2 py-[1px] text-[10px] leading-[1.4] font-normal sm:min-h-6',
        'dark:border-neutral-700/80 dark:bg-neutral-800 dark:text-neutral-200',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:border-neutral-400/70 hover:bg-neutral-300/80 hover:text-neutral-950 active:scale-[0.96] dark:hover:border-neutral-600 dark:hover:bg-neutral-700 dark:hover:text-neutral-50',
        'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
        isRestored && 'bg-neutral-300/90 text-neutral-950 dark:bg-neutral-700 dark:text-neutral-50',
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={isRestored ? 'restored' : 'restore'}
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
                {isRestored ? (
                  <Check className="h-2.5 w-2.5 stroke-[2]" aria-hidden="true" />
                ) : (
                  <RotateCcw
                    className="h-2.5 w-2.5 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cp-btn:-rotate-45"
                    aria-hidden="true"
                  />
                )}
              </motion.span>
            </AnimatePresence>
          </span>

          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={isRestored ? 'restored-txt' : 'restore-txt'}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 3, filter: 'blur(2px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -3, filter: 'blur(2px)' }
              }
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              {isRestored ? 'Restored' : 'Restore'}
            </motion.span>
          </AnimatePresence>
        </>
      )}
    </button>
  );
}

export interface CheckpointProps {
  label?: string;
  timestamp?: string;
  icon?: React.ReactNode;
  variant?: CheckpointVariant;
  restored?: boolean;
  onRestore?: () => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Conversation checkpoint marker with a Restore action.
 * Supports both composable children and standalone props.
 */
export function Checkpoint({
  label = 'Checkpoint saved',
  timestamp,
  icon,
  variant = 'inline',
  restored,
  onRestore,
  children,
  className,
}: CheckpointProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="group/cp w-full"
    >
      <Marker variant="separator" className={className}>
        <MarkerContent
          className={cn(
            'inline-flex max-w-full flex-wrap items-center justify-center gap-2 text-[11px] leading-[1.4]',
            variant === 'pill'
              ? 'border-border/75 bg-foreground/[0.03] text-muted-foreground rounded-full border-[0.5px] py-0.5 pr-1 pl-2.5 dark:bg-foreground/[0.05]'
              : 'text-muted-foreground px-1'
          )}
        >
          {children ?? (
            <>
              <CheckpointIcon className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cp:scale-110">
                {icon}
              </CheckpointIcon>
              <span className="truncate font-normal">{label}</span>
              {timestamp && (
                <span className="text-muted-foreground/65 shrink-0 text-[10px] tabular-nums">
                  {timestamp}
                </span>
              )}
              <CheckpointTrigger
                restored={restored}
                onRestore={onRestore}
                className={variant === 'pill' ? 'rounded-full' : undefined}
              />
            </>
          )}
        </MarkerContent>
      </Marker>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Interactive Thread Restore + Variants)                       */
/* -------------------------------------------------------------------------- */

interface DemoMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  checkpoint?: { label: string; timestamp: string };
}

const INITIAL_THREAD: DemoMessage[] = [
  {
    id: 'm0',
    role: 'user',
    text: 'Create the initial pricing card layout.',
  },
  {
    id: 'm1',
    role: 'assistant',
    text: 'Created PricingCard with 3 tiers and monthly/annual toggle.',
    checkpoint: { label: 'Pricing card ready', timestamp: '10:42 AM' },
  },
  {
    id: 'm2',
    role: 'user',
    text: 'Add a 3D tilt effect and neon border.',
  },
  {
    id: 'm3',
    role: 'assistant',
    text: 'Added 3D hover tilt and glowing border around the card.',
  },
];

export default function CheckpointDemo() {
  const [messages, setMessages] = useState<DemoMessage[]>(INITIAL_THREAD);
  const [variant, setVariant] = useState<CheckpointVariant>('inline');
  const prefersReducedMotion = useReducedMotion();

  const handleRestore = (id: string) => {
    setMessages((prev) => restoreMessagesAtCheckpoint(prev, id));
  };

  const reset = () => setMessages(INITIAL_THREAD);
  const canReset = messages.length < INITIAL_THREAD.length;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 p-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px]">
          {canReset
            ? 'Restored to checkpoint — later turns removed.'
            : 'Click Restore to rewind and drop later turns.'}
        </span>

        <div className="flex items-center gap-1.5">
          {canReset && (
            <button
              type="button"
              onClick={reset}
              className="text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
            >
              <RotateCcw className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}

          <div
            role="group"
            aria-label="Checkpoint variant"
            className="border-border/70 bg-muted/60 inline-flex rounded-full border-[0.5px] p-0.5"
          >
            {(['inline', 'pill'] as const).map((v) => {
              const active = variant === v;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setVariant(v)}
                  className={cn(
                    'focus-visible:ring-ring relative min-h-6 cursor-pointer rounded-full px-2.5 text-[10.5px] font-medium capitalize transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]',
                    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="checkpoint-variant-pill"
                      transition={SPRING_SNAPPY}
                      className="bg-background shadow-xs absolute inset-0 rounded-full"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{v}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      height: 0,
                      filter: 'blur(3px)',
                      transition: {
                        height: { duration: 0.2, ease: EASE_OUT },
                        opacity: { duration: 0.14, ease: EASE_OUT },
                      },
                    }
              }
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="space-y-2 overflow-hidden"
            >
              <div
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-xs',
                  msg.role === 'user'
                    ? 'bg-foreground/[0.055] text-foreground ml-auto w-fit max-w-[85%]'
                    : 'text-foreground/90'
                )}
              >
                <span className="text-muted-foreground/75 mr-1.5 text-[10px] font-medium uppercase tracking-wide">
                  {msg.role === 'user' ? 'You' : 'AI'}
                </span>
                <span>{msg.text}</span>
              </div>

              {msg.checkpoint && (
                <Checkpoint
                  label={msg.checkpoint.label}
                  timestamp={msg.checkpoint.timestamp}
                  variant={variant}
                  onRestore={() => handleRestore(msg.id)}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
