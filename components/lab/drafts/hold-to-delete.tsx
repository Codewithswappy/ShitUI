'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  useImperativeHandle,
} from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { IconTrash, IconCheck, IconRotateClockwise } from '@tabler/icons-react';

const calmEase = [0.22, 1, 0.36, 1] as const;

export interface HoldToDeleteHandle {
  reset: () => void;
  start: () => void;
  cancel: () => void;
}

export interface HoldToDeleteProps {
  ref?: React.Ref<HoldToDeleteHandle>;
  label?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  holdDuration?: number;
  autoResetMs?: number;
  variant?: 'danger' | 'confirm' | 'neutral';
  waveColor?: string;
  icon?: React.ReactNode;
  confirmedIcon?: React.ReactNode;
  confirmedClassName?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  onReset?: () => void;
  disabled?: boolean;
  className?: string;
}

export function HoldToDelete({
  ref,
  label = 'Hold to delete',
  holdingLabel = 'Keep holding...',
  confirmedLabel = 'Deleted',
  holdDuration = 1600,
  autoResetMs,
  variant = 'danger',
  waveColor,
  icon,
  confirmedIcon,
  confirmedClassName,
  onConfirm,
  onCancel,
  onReset,
  disabled = false,
  className,
}: HoldToDeleteProps) {
  const [status, setStatus] = useState<'idle' | 'holding' | 'confirmed'>('idle');
  const [isUndoing, setIsUndoing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoldingRef = useRef(false);
  const hintId = useId();
  const waterClipId = useId();
  const waterGradId = useId();
  const causticGradId = useId();
  const prefersReducedMotion = useReducedMotion();

  const clearHoldTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearUndoTimer = useCallback(() => {
    if (undoTimerRef.current !== null) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      clearUndoTimer();
      if (cancelTimerRef.current !== null) {
        clearTimeout(cancelTimerRef.current);
      }
    };
  }, [clearHoldTimer, clearUndoTimer]);

  useEffect(() => {
    if (status === 'confirmed' && autoResetMs && autoResetMs > 0) {
      const t = setTimeout(() => {
        setStatus('idle');
        setAnnouncement('');
        onReset?.();
      }, autoResetMs);
      return () => clearTimeout(t);
    }
  }, [autoResetMs, onReset, status]);

  const reset = useCallback(() => {
    clearHoldTimer();
    clearUndoTimer();
    isHoldingRef.current = false;
    setIsUndoing(true);
    setStatus('idle');
    setAnnouncement('Action reset');
    onReset?.();
    buttonRef.current?.focus();
    undoTimerRef.current = setTimeout(() => {
      setIsUndoing(false);
      undoTimerRef.current = null;
    }, holdDuration);
  }, [clearHoldTimer, clearUndoTimer, holdDuration, onReset]);

  const startHold = useCallback(() => {
    if (disabled || status === 'confirmed' || isHoldingRef.current) return;

    clearUndoTimer();
    setIsUndoing(false);
    isHoldingRef.current = true;
    setStatus('holding');
    setAnnouncement(`Holding to confirm: ${label}`);

    clearHoldTimer();
    timerRef.current = setTimeout(() => {
      if (!isHoldingRef.current) return;
      isHoldingRef.current = false;
      timerRef.current = null;
      setStatus('confirmed');
      setAnnouncement(confirmedLabel);
      onConfirm?.();
    }, holdDuration);
  }, [clearHoldTimer, clearUndoTimer, confirmedLabel, disabled, holdDuration, label, onConfirm, status]);

  const cancelHold = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    clearHoldTimer();
    setStatus('idle');
    setIsCancelling(true);
    if (cancelTimerRef.current !== null) clearTimeout(cancelTimerRef.current);
    cancelTimerRef.current = setTimeout(() => {
      setIsCancelling(false);
      cancelTimerRef.current = null;
    }, 300);
    setAnnouncement('Hold cancelled');
    onCancel?.();
  }, [clearHoldTimer, onCancel]);

  useImperativeHandle(
    ref,
    () => ({ reset, start: startHold, cancel: cancelHold }),
    [reset, startHold, cancelHold]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape' && isHoldingRef.current) {
      e.preventDefault();
      cancelHold();
      return;
    }
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) {
        startHold();
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      cancelHold();
    }
  };

  const isDanger = variant === 'danger';
  const isConfirmVariant = variant === 'confirm';
  const durationSec = holdDuration / 1000;
  const isConfirmed = status === 'confirmed';
  const isHolding = status === 'holding';
  const waveStrokeColor =
    waveColor ?? (isDanger ? '#b91c1c' : isConfirmVariant ? '#059669' : '#171717');

  return (
    <div className={cn('relative inline-flex items-center select-none', className)}>
      <span id={hintId} className="sr-only">
        Press and hold for {durationSec.toFixed(1)} seconds to confirm.
      </span>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      <motion.div
        animate={
          isCancelling && !prefersReducedMotion
            ? { x: [0, -3, 3, -1.5, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.28, ease: calmEase }}
      >
        <motion.button
          ref={buttonRef}
          type="button"
          disabled={disabled}
          aria-disabled={disabled || isConfirmed || undefined}
          aria-describedby={!isConfirmed ? hintId : undefined}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            startHold();
          }}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onBlur={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          animate={{
            scale: isHolding && !prefersReducedMotion ? 0.98 : 1,
          }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className={cn(
            'relative inline-flex h-10 min-w-[168px] items-center justify-center overflow-hidden rounded-full border px-5 text-xs font-medium transition-colors duration-200',
            'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950',
            'touch-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]',
            isConfirmed
              ? cn(
                  isDanger
                    ? 'cursor-default border-red-500/50 bg-red-50 text-red-800 focus-visible:ring-red-600/70 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200 dark:focus-visible:ring-red-400/70'
                    : 'cursor-default border-emerald-600/40 bg-emerald-50 text-emerald-800 focus-visible:ring-emerald-600/70 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-200 dark:focus-visible:ring-emerald-400/70',
                  confirmedClassName
                )
              : isDanger
                ? 'cursor-pointer border-red-400/80 bg-white text-red-800 hover:border-red-500 focus-visible:ring-red-700/70 dark:border-red-700 dark:bg-neutral-900 dark:text-red-300 dark:hover:border-red-600 dark:focus-visible:ring-red-400/70'
                : isConfirmVariant
                  ? 'cursor-pointer border-emerald-500/70 bg-white text-emerald-800 hover:border-emerald-600 focus-visible:ring-emerald-600/70 dark:border-emerald-700 dark:bg-neutral-900 dark:text-emerald-300 dark:hover:border-emerald-600 dark:focus-visible:ring-emerald-400/70'
                  : 'cursor-pointer border-neutral-300 bg-white text-neutral-800 hover:border-neutral-400 focus-visible:ring-neutral-700/70 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-600 dark:focus-visible:ring-neutral-300/70',
            'shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.06)]',
            'disabled:cursor-not-allowed disabled:opacity-50'
          )}
        >
          {/* Realistic calm left-to-right flowing water (stays mounted so reset recedes at same speed) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              x: isHolding || isConfirmed ? '0%' : '-102%',
              opacity: isConfirmed ? 0 : 0.24,
            }}
            transition={{
              x: {
                duration: prefersReducedMotion ? 0.01 : durationSec,
                ease: [0.37, 0, 0.63, 1],
              },
              opacity: {
                duration: prefersReducedMotion ? 0.01 : 0.25,
                ease: 'easeOut',
              },
            }}
            style={{ color: waveStrokeColor }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[122%] overflow-hidden dark:opacity-34"
          >
            {prefersReducedMotion ? (
              <div className="h-full w-full bg-current" />
            ) : (
              <svg
                viewBox="0 0 240 40"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <defs>
                  <linearGradient id={waterGradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={waveStrokeColor} stopOpacity="0.92" />
                    <stop offset="72%" stopColor={waveStrokeColor} stopOpacity="0.72" />
                    <stop offset="100%" stopColor={waveStrokeColor} stopOpacity="0.95" />
                  </linearGradient>

                  <radialGradient id={causticGradId} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={waveStrokeColor} stopOpacity="0.55" />
                    <stop offset="60%" stopColor={waveStrokeColor} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={waveStrokeColor} stopOpacity="0" />
                  </radialGradient>

                  <clipPath id={waterClipId}>
                    <motion.path
                      animate={{ y: [0, -40] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                      d="M0 0 H214 C228 8 228 12 214 20 C200 28 200 32 214 40 C228 48 228 52 214 60 C200 68 200 72 214 80 V80 H0 Z"
                    />
                  </clipPath>
                </defs>

                <g clipPath={`url(#${waterClipId})`}>
                  <rect x="0" y="0" width="240" height="40" fill={`url(#${waterGradId})`} />

                  <motion.ellipse
                    cx="40"
                    cy="18"
                    rx="58"
                    ry="24"
                    fill={`url(#${causticGradId})`}
                    animate={{ x: [-40, 220], y: [-3, 3] }}
                    transition={{
                      x: { duration: 2.6, repeat: Infinity, ease: 'linear' },
                      y: { duration: 1.8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                    }}
                  />
                  <motion.ellipse
                    cx="130"
                    cy="24"
                    rx="64"
                    ry="26"
                    fill={`url(#${causticGradId})`}
                    animate={{ x: [-80, 180], y: [3, -3] }}
                    transition={{
                      x: { duration: 3.4, repeat: Infinity, ease: 'linear' },
                      y: { duration: 2.2, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                    }}
                  />
                </g>
              </svg>
            )}
          </motion.div>

          {/* Foreground content */}
          <span className="relative z-10 flex h-5 items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              {isConfirmed ? (
                <motion.span
                  key="confirmed"
                  initial={{
                    opacity: 0,
                    scale: prefersReducedMotion ? 1 : 0.9,
                    filter: prefersReducedMotion ? 'none' : 'blur(4px)',
                  }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{
                    opacity: 0,
                    transition: { duration: prefersReducedMotion ? 0.01 : 0.08, ease: 'easeOut' },
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 420, damping: 24 }
                  }
                  className="flex items-center gap-1.5"
                >
                  {confirmedIcon ?? <IconCheck className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />}
                  <span>{confirmedLabel}</span>
                </motion.span>
              ) : (
                <motion.span
                  key={isHolding ? 'holding' : 'idle'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.14, ease: calmEase }}
                  className="flex items-center gap-2"
                >
                  <span className="relative flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                    {isHolding ? (
                      <svg className="h-4 w-4 -rotate-90" viewBox="0 0 18 18" fill="none">
                        <circle
                          cx="9"
                          cy="9"
                          r={7}
                          stroke="currentColor"
                          strokeOpacity="0.22"
                          strokeWidth="2"
                        />
                        <motion.circle
                          cx="9"
                          cy="9"
                          r={7}
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: durationSec, ease: 'linear' }}
                        />
                      </svg>
                    ) : isUndoing && !prefersReducedMotion ? (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          delay: durationSec * 0.54,
                          duration: 0.12,
                          ease: calmEase,
                        }}
                        className="inline-flex items-center justify-center"
                      >
                        {icon || <IconTrash className="h-3.5 w-3.5 stroke-[2]" />}
                      </motion.span>
                    ) : (
                      icon || <IconTrash className="h-3.5 w-3.5 stroke-[2]" />
                    )}
                  </span>

                  {isUndoing && !prefersReducedMotion ? (
                    <span>
                      <span className="sr-only">{label}</span>
                      <span aria-hidden="true" className="inline-flex">
                        {Array.from(label).map((char, idx, arr) => {
                          const revIdx = arr.length - 1 - idx;
                          const step = arr.length > 1 ? revIdx / (arr.length - 1) : 0;
                          return (
                            <motion.span
                              key={`${idx}-${char}`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{
                                delay: durationSec * (0.02 + step * 0.46),
                                duration: 0.08,
                                ease: 'linear',
                              }}
                              className="inline-block whitespace-pre"
                            >
                              {char}
                            </motion.span>
                          );
                        })}
                      </span>
                    </span>
                  ) : (
                    <span>{isHolding ? holdingLabel : label}</span>
                  )}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </motion.button>
      </motion.div>
    </div>
  );
}

function LabUndoButton({
  visible,
  onClick,
  reducedMotion,
}: {
  visible: boolean;
  onClick: () => void;
  reducedMotion: boolean | null;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{
            opacity: 0,
            x: reducedMotion ? 0 : -6,
            scale: reducedMotion ? 1 : 0.88,
          }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{
            opacity: 0,
            x: reducedMotion ? 0 : -6,
            scale: reducedMotion ? 1 : 0.88,
          }}
          whileTap={reducedMotion ? undefined : { scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 26 }}
          onClick={onClick}
          aria-label="Undo action"
          className="group absolute left-full ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-700/70 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-neutral-300/70 dark:focus-visible:ring-offset-neutral-950"
        >
          <IconRotateClockwise
            className="h-3.5 w-3.5 stroke-[2] transition-transform duration-300 ease-out group-hover:-rotate-45"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function HoldToDeleteDemo() {
  const deleteRef = useRef<HoldToDeleteHandle>(null);
  const [isDeleted, setIsDeleted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement) return;
      e.preventDefault();
      if (!e.repeat) deleteRef.current?.start();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement) return;
      e.preventDefault();
      deleteRef.current?.cancel();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-3 p-6">
      <div className="relative inline-flex items-center">
        <HoldToDelete
          ref={deleteRef}
          onConfirm={() => setIsDeleted(true)}
          onReset={() => setIsDeleted(false)}
        />

        <LabUndoButton
          visible={isDeleted}
          reducedMotion={prefersReducedMotion}
          onClick={() => {
            setIsDeleted(false);
            deleteRef.current?.reset();
          }}
        />
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Press and hold (or hold Space) to delete
      </p>
    </div>
  );
}
