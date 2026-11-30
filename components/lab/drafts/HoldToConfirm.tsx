'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { IconTrash, IconCheck, IconRotateClockwise } from '@tabler/icons-react';

export interface HoldToConfirmProps {
  label?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  holdDuration?: number;
  autoResetMs?: number;
  variant?: 'danger' | 'neutral';
  icon?: React.ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
}

export function HoldToConfirm({
  label = 'Hold to delete',
  holdingLabel = 'Keep holding...',
  confirmedLabel = 'Deleted',
  holdDuration = 1400,
  autoResetMs,
  variant = 'danger',
  icon,
  onConfirm,
  onCancel,
  onReset,
  disabled = false,
  className,
}: HoldToConfirmProps) {
  const [status, setStatus] = useState<'idle' | 'holding' | 'confirmed'>('idle');
  const [progress, setProgress] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const isHoldingRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  useEffect(() => {
    if (status === 'confirmed' && autoResetMs && autoResetMs > 0) {
      const t = setTimeout(() => {
        setStatus('idle');
        setProgress(0);
        onReset?.();
      }, autoResetMs);
      return () => clearTimeout(t);
    }
  }, [autoResetMs, onReset, status]);

  const startHold = useCallback(() => {
    if (disabled || status === 'confirmed' || isHoldingRef.current) return;

    isHoldingRef.current = true;
    setStatus('holding');
    setAnnouncement(`Holding to confirm: ${label}`);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!isHoldingRef.current || startTimeRef.current === null) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(elapsed / holdDuration, 1);
      setProgress(next);

      if (next >= 1) {
        isHoldingRef.current = false;
        stopAnimation();
        setStatus('confirmed');
        setAnnouncement(confirmedLabel);
        onConfirm?.();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [confirmedLabel, disabled, holdDuration, label, onConfirm, status, stopAnimation]);

  const cancelHold = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    stopAnimation();
    setStatus('idle');
    setProgress(0);
    setAnnouncement('Hold cancelled');
    onCancel?.();
  }, [onCancel, stopAnimation]);

  const handleReset = () => {
    setStatus('idle');
    setProgress(0);
    setAnnouncement('Action reset');
    onReset?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelHold();
    }
  };

  const isDanger = variant === 'danger';
  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className={cn('inline-flex items-center gap-2 select-none', className)}>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      <motion.button
        type="button"
        disabled={disabled || status === 'confirmed'}
        onPointerDown={startHold}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        animate={{
          scale: status === 'holding' && !prefersReducedMotion ? 0.975 : 1,
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        aria-label={status === 'confirmed' ? confirmedLabel : `${label}. Press and hold to confirm.`}
        aria-pressed={status === 'holding'}
        className={cn(
          'relative inline-flex h-10 min-w-[168px] items-center justify-center overflow-hidden rounded-full border px-4 text-xs font-medium transition-colors',
          'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900',
          'touch-none [-webkit-tap-highlight-color:transparent]',
          status === 'confirmed'
            ? 'cursor-default border-emerald-600/30 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-950/60 dark:text-emerald-300'
            : isDanger
              ? 'cursor-pointer border-red-300 bg-white text-red-700 hover:border-red-400 dark:border-red-800/80 dark:bg-neutral-900 dark:text-red-400 dark:hover:border-red-700'
              : 'cursor-pointer border-neutral-300 bg-white text-neutral-800 hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-600',
          'shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.06)]',
          'disabled:opacity-75'
        )}
      >
        {/* Smooth progress fill backdrop */}
        {status !== 'confirmed' && (
          <div
            aria-hidden="true"
            style={{
              width: `${progress * 100}%`,
              transition:
                status === 'holding' || prefersReducedMotion
                  ? 'none'
                  : 'width 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className={cn(
              'pointer-events-none absolute inset-y-0 left-0',
              isDanger
                ? 'bg-red-600/12 dark:bg-red-500/22'
                : 'bg-neutral-900/10 dark:bg-white/14'
            )}
          />
        )}

        {/* Foreground content */}
        <span className="relative z-10 flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'confirmed' ? (
              <motion.span
                key="confirmed"
                initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.7 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 450, damping: 24 }
                }
                className="flex items-center gap-1.5"
              >
                <IconCheck className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
                <span>{confirmedLabel}</span>
              </motion.span>
            ) : (
              <motion.span
                key="idle-or-holding"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.12 }}
                className="flex items-center gap-2"
              >
                <span className="relative flex h-4 w-4 items-center justify-center" aria-hidden="true">
                  {status === 'holding' ? (
                    <svg className="h-4 w-4 -rotate-90" viewBox="0 0 18 18" fill="none">
                      <circle
                        cx="9"
                        cy="9"
                        r={radius}
                        stroke="currentColor"
                        strokeOpacity="0.22"
                        strokeWidth="2"
                      />
                      <circle
                        cx="9"
                        cy="9"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                  ) : (
                    icon || <IconTrash className="h-3.5 w-3.5 stroke-[2]" />
                  )}
                </span>
                <span>{status === 'holding' ? holdingLabel : label}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>

      {/* Subtle Undo button when confirmed */}
      <AnimatePresence>
        {status === 'confirmed' && !autoResetMs && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -6, scale: prefersReducedMotion ? 1 : 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: prefersReducedMotion ? 0 : -6, scale: prefersReducedMotion ? 1 : 0.9 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleReset}
            aria-label="Reset action"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900"
          >
            <IconRotateClockwise className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function HoldToConfirmDemo() {
  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-4 p-6">
      <HoldToConfirm />
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Press and hold (or hold Space) for 1.4s to confirm
      </p>
    </div>
  );
}
