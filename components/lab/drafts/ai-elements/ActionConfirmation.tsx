'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { ThinkingOrb } from './ThinkingOrb';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Terminal, RotateCcw, Check, X } from 'lucide-react';
import { Bubble, BubbleContent } from './MessageBubble';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
  TraceLine,
  TraceIcon,
  TraceTitle,
} from './ActivityTrace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type ConfirmationState =
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-denied'
  | 'pending'
  | 'approved'
  | 'denied';

interface ConfirmationContextValue {
  state: ConfirmationState;
  approved: boolean | undefined;
}

const ConfirmationContext = createContext<ConfirmationContextValue | null>(null);

function useConfirmationContext() {
  const ctx = useContext(ConfirmationContext);
  if (!ctx) throw new Error('Confirmation subcomponents must be used inside <Confirmation>.');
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
  const stepDelay = Math.min(0.02, 0.14 / Math.max(words.length, 1));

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

export interface ConfirmationProps {
  approval?: { id: string; approved?: boolean; reason?: string };
  state: ConfirmationState;
  children: React.ReactNode;
  className?: string;
}

export function Confirmation({ approval, state, children, className }: ConfirmationProps) {
  const prefersReducedMotion = useReducedMotion();
  const isAnswered =
    state === 'approved' ||
    state === 'denied' ||
    state === 'output-available' ||
    state === 'output-denied' ||
    state === 'approval-responded';

  return (
    <ConfirmationContext.Provider value={{ state, approved: approval?.approved }}>
      <div className={cn('relative w-full max-w-md', className)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {isAnswered ? (
            <motion.div
              key="answered"
              layout={prefersReducedMotion ? false : 'position'}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="w-full"
            >
              {children}
            </motion.div>
          ) : (
            <motion.div
              key="pending"
              role="region"
              aria-label="Action approval required"
              layout={prefersReducedMotion ? false : 'position'}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="relative flex w-full flex-col gap-2.5 border-l border-border/75 py-0.5 pl-3.5"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ConfirmationContext.Provider>
  );
}

export function ConfirmationRequest({ children }: { children: React.ReactNode }) {
  const { state } = useConfirmationContext();
  if (state !== 'pending' && state !== 'approval-requested') return null;
  return <>{children}</>;
}

export function ConfirmationAccepted({ children }: { children: React.ReactNode }) {
  const { state, approved } = useConfirmationContext();
  if (state === 'approved' || state === 'output-available' || (state === 'approval-responded' && approved)) {
    return <>{children}</>;
  }
  return null;
}

export function ConfirmationRejected({ children }: { children: React.ReactNode }) {
  const { state, approved } = useConfirmationContext();
  if (state === 'denied' || state === 'output-denied' || (state === 'approval-responded' && approved === false)) {
    return <>{children}</>;
  }
  return null;
}

export function ConfirmationTitle({
  icon,
  description,
  children,
  className,
}: {
  icon?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={cn('flex min-w-0 items-start gap-2', className)}>
      <motion.span
        initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        className="mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        {icon ?? <Terminal className="h-3.5 w-3.5 stroke-[1.6]" />}
      </motion.span>
      <div className="min-w-0 flex-1">
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="break-words text-[13px] font-medium leading-snug tracking-tight text-foreground"
        >
          {children}
        </motion.p>
        {description && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: 0.035, ease: EASE_OUT }}
            className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground"
          >
            {description}
          </motion.p>
        )}
      </div>
    </div>
  );
}

export function ConfirmationActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: 0.055, ease: EASE_OUT }}
      className={cn('flex shrink-0 flex-wrap items-center gap-2 pl-6', className)}
    >
      {children}
    </motion.div>
  );
}

export interface ConfirmationActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
  icon?: React.ReactNode;
}

export function ConfirmationAction({
  variant = 'primary',
  icon,
  className,
  children,
  ...props
}: ConfirmationActionProps) {
  return (
    <button
      type="button"
      className={cn(
        'group inline-flex min-h-9 sm:min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium',
        '[-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,color,box-shadow,transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'enabled:active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        variant === 'primary'
          ? 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500'
          : 'bg-neutral-200/75 text-neutral-700 hover:bg-rose-100 hover:text-rose-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-rose-950/80 dark:hover:text-rose-300',
        className
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
            variant === 'primary'
              ? 'group-hover:scale-110 group-active:scale-95'
              : 'group-hover:rotate-90 group-active:scale-90'
          )}
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
    </button>
  );
}

export interface ActionConfirmationProps {
  title: string;
  description?: string;
  command?: string;
  state?: ConfirmationState;
  onApprove?: () => void;
  onDeny?: () => void;
  className?: string;
}

export function ActionConfirmation({
  title,
  description,
  command,
  state: controlledState,
  onApprove,
  onDeny,
  className,
}: ActionConfirmationProps) {
  const prefersReducedMotion = useReducedMotion();
  const [internalState, setInternalState] = useState<ConfirmationState>('approval-requested');
  const state = controlledState ?? internalState;

  const approve = () => {
    if (controlledState === undefined) setInternalState('output-available');
    onApprove?.();
  };

  const deny = () => {
    if (controlledState === undefined) setInternalState('output-denied');
    onDeny?.();
  };

  return (
    <Confirmation state={state} className={className}>
      <ConfirmationRequest>
        <ConfirmationTitle description={description}>{title}</ConfirmationTitle>
        <ConfirmationActions>
          <ConfirmationAction
            variant="outline"
            icon={<X className="h-3 w-3 stroke-[1.8]" />}
            onClick={deny}
          >
            Deny
          </ConfirmationAction>
          <ConfirmationAction
            variant="primary"
            icon={<Check className="h-3 w-3 stroke-[2]" />}
            onClick={approve}
          >
            Approve
          </ConfirmationAction>
        </ConfirmationActions>
      </ConfirmationRequest>

      <ConfirmationAccepted>
        <Trace>
          <TraceLine>
            <TraceIcon>
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="inline-flex"
              >
                <Terminal className="h-3.5 w-3.5 stroke-[1.6]" />
              </motion.span>
            </TraceIcon>
            <TraceTitle>Ran {command ?? title}</TraceTitle>
          </TraceLine>
        </Trace>
      </ConfirmationAccepted>

      <ConfirmationRejected>
        <Trace>
          <TraceLine status="error">
            <TraceIcon>
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="inline-flex"
              >
                <Terminal className="h-3.5 w-3.5 stroke-[1.6]" />
              </motion.span>
            </TraceIcon>
            <TraceTitle>Denied {command ?? title}</TraceTitle>
          </TraceLine>
        </Trace>
      </ConfirmationRejected>
    </Confirmation>
  );
}

export default function ConfirmationDemo() {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState<'thinking' | 'asking' | 'approved' | 'denied'>('thinking');

  useEffect(() => {
    setPhase('thinking');
    const t = setTimeout(() => setPhase('asking'), 1200);
    return () => clearTimeout(t);
  }, [runId]);

  const isThinking = phase === 'thinking';
  const confState: ConfirmationState =
    phase === 'approved'
      ? 'output-available'
      : phase === 'denied'
        ? 'output-denied'
        : 'approval-requested';

  return (
    <LayoutGroup>
      <div className="flex min-h-[248px] w-full flex-col items-center justify-start p-4 pt-6">
        <div className="w-full max-w-md space-y-3">
          <div className="flex justify-end">
            <Bubble align="end" variant="default">
              <BubbleContent>Rotate the staging API keys before release.</BubbleContent>
            </Bubble>
          </div>

          <Trace>
            <TraceCollapsible isExpanded={isThinking} defaultExpanded>
              <TraceCollapsibleTrigger>
                <TraceLine status={isThinking ? 'running' : undefined}>
                  <TraceIcon>
                    <AnimatePresence mode="wait" initial={false}>
                      {isThinking ? (
                        <motion.span
                          key="orb"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center justify-center"
                        >
                          <ThinkingOrb state="solving" size={18} dark={resolvedTheme === 'dark'} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="done-check"
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center justify-center text-emerald-600 dark:text-emerald-400"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.2]" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </TraceIcon>
                  <TraceTitle>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={isThinking ? 'thinking-label' : 'thought-label'}
                        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.16, ease: EASE_OUT }}
                        className="inline-block"
                      >
                        {isThinking ? 'Thinking' : 'Thought'}
                      </motion.span>
                    </AnimatePresence>
                  </TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  <AnimatedWords text="Rotating staging keys invalidates active test tokens, so I should ask before running the command." />
                </p>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>

          <AnimatePresence mode="popLayout" initial={false}>
            {!isThinking && (
              <motion.div
                key="confirmation-slot"
                layout={prefersReducedMotion ? false : 'position'}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
              >
                <ActionConfirmation
                  title="Run env-vault rotate --env staging?"
                  description="Applies new key rotation in the staging workspace."
                  command="env-vault rotate --env staging"
                  state={confState}
                  onApprove={() => setPhase('approved')}
                  onDeny={() => setPhase('denied')}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            layout={prefersReducedMotion ? false : 'position'}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            role="status"
            aria-live="polite"
            className="min-h-4"
          >
            <AnimatePresence mode="wait" initial={false}>
              {(phase === 'approved' || phase === 'denied') && (
                <motion.p
                  key={phase}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                  className="text-xs leading-relaxed text-foreground/90"
                >
                  <AnimatedWords
                    text={
                      phase === 'approved'
                        ? 'Rotated staging API keys and updated the active vault.'
                        : 'Left the existing staging API keys unchanged.'
                    }
                  />
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>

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
              <span>Reset</span>
            </button>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
}
