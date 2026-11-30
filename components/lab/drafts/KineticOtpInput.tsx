'use client';

import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { IconCheck, IconAlertCircle } from '@tabler/icons-react';

export type OtpStatus = 'idle' | 'verifying' | 'matched' | 'success' | 'error';

export interface KineticOtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  status?: OtpStatus;
  onChange?: (code: string) => void;
  onVerify?: (code: string) => Promise<boolean | void> | boolean | void;
  onComplete?: (code: string) => Promise<boolean | void> | boolean | void;
  onSuccess?: (code: string) => void;
  onError?: (error: Error) => void;
  onReset?: () => void;
  autoResetDelay?: number;
  mask?: boolean;
  name?: string;
  required?: boolean;
  label?: string;
  hintText?: string;
  errorMessage?: string;
  verifiedLabel?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

export function KineticOtpInput({
  length = 6,
  value,
  defaultValue = '',
  status: controlledStatus,
  onChange,
  onVerify,
  onComplete,
  onSuccess,
  onError,
  onReset,
  autoResetDelay = 1600,
  mask = false,
  name,
  required = false,
  label = 'Verification code',
  hintText = 'Enter 123456 to verify',
  errorMessage: externalError,
  verifiedLabel = 'Verified',
  autoFocus = false,
  disabled = false,
  className,
}: KineticOtpInputProps) {
  const isControlled = value !== undefined;
  const isStatusControlled = controlledStatus !== undefined;
  const sanitize = useCallback(
    (str: string) => str.replace(/\D/g, '').slice(0, length),
    [length]
  );

  const [internalCode, setInternalCode] = useState<string>(() => sanitize(defaultValue));
  const code = isControlled ? sanitize(value) : internalCode;

  const [isFocused, setIsFocused] = useState<boolean>(autoFocus);
  const [internalStatus, setInternalStatus] = useState<OtpStatus>('idle');
  const status = isStatusControlled ? controlledStatus : internalStatus;
  const [internalError, setInternalError] = useState<string>('');
  const [shakeKey, setShakeKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevStatusRef = useRef<OtpStatus>(status);
  const shouldFocusOnMountRef = useRef<boolean>(autoFocus);
  const id = useId();
  const prefersReducedMotion = useReducedMotion();

  const effectiveError = externalError || internalError;
  const slotWidth = 44;
  const slotGap = 8;
  const expandedWidth = length * slotWidth + Math.max(0, length - 1) * slotGap + 16;
  const struckWidth = length * slotWidth + 16;
  const mergedWidth = 176;

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (status === 'idle' && (prev === 'error' || prev === 'success' || prev === 'matched')) {
      if (inputRef.current) {
        shouldFocusOnMountRef.current = false;
        requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      } else {
        // Wait for AnimatePresence exit before <input> mounts
        shouldFocusOnMountRef.current = true;
      }
    }
  }, [status]);

  useEffect(() => {
    if (externalError) {
      if (!isStatusControlled) setInternalStatus('error');
      setShakeKey((k) => k + 1);
      setAnnouncement(externalError);
    }
  }, [externalError, isStatusControlled]);

  const updateCode = useCallback(
    (next: string) => {
      if (!isControlled) {
        setInternalCode(next);
      }
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  const triggerVerify = async (submittedCode: string) => {
    const verifyHandler = onVerify || onComplete;
    if (!isStatusControlled) setInternalStatus('verifying');
    setInternalError('');
    setAnnouncement('Verifying code');

    try {
      if (verifyHandler) {
        const res = await verifyHandler(submittedCode);
        if (res === false) {
          throw new Error('Invalid code, try again');
        }
      } else {
        await new Promise((r) => setTimeout(r, 1500));
        if (submittedCode !== '123456') {
          throw new Error('Invalid code, try again');
        }
      }
      if (!isStatusControlled) setInternalStatus('matched');
      setIsFocused(false);
      setAnnouncement(`${verifiedLabel}. Verification complete.`);
      onSuccess?.(submittedCode);
      setTimeout(() => {
        if (!isStatusControlled) setInternalStatus('success');
        if (autoResetDelay > 0) {
          setTimeout(() => {
            updateCode('');
            if (!isStatusControlled) setInternalStatus('idle');
            onReset?.();
          }, autoResetDelay);
        }
      }, 500);
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error('Invalid code, try again');
      const msg = errorObj.message || 'Invalid code, try again';
      if (!isStatusControlled) setInternalStatus('error');
      setInternalError(msg);
      setShakeKey((k) => k + 1);
      setAnnouncement(msg);
      onError?.(errorObj);
      setTimeout(() => {
        updateCode('');
        if (!isStatusControlled) setInternalStatus('idle');
        inputRef.current?.focus();
      }, 680);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || status === 'verifying' || status === 'matched' || status === 'success') return;
    const clean = sanitize(e.target.value);

    if (internalError) setInternalError('');
    updateCode(clean);

    if (clean.length === length) {
      triggerVerify(clean);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled || status === 'verifying' || status === 'matched' || status === 'success') return;
    e.preventDefault();
    const pasted = sanitize(e.clipboardData.getData('text'));
    if (!pasted) return;
    if (internalError) setInternalError('');
    updateCode(pasted);
    if (pasted.length === length) {
      triggerVerify(pasted);
    }
  };

  const activeSlot = Math.min(code.length, length - 1);
  const isSuccess = status === 'success';
  const isMatched = status === 'matched';
  const isVerifying = status === 'verifying';
  const isError = status === 'error';

  const mergeSpring = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 };

  const targetWidth = isSuccess ? mergedWidth : isError ? struckWidth : expandedWidth;

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className={cn('flex flex-col items-center gap-1.5 select-none', className)}
    >
      <label id={`${id}-label`} htmlFor={`${id}-input`} className="sr-only">
        {label}
      </label>

      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      <motion.div
        key={shakeKey}
        animate={
          isError && !prefersReducedMotion
            ? { x: [0, -7, 7, -5, 5, -2, 2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className="flex items-center justify-center"
      >
        <motion.div
          animate={{
            width: targetWidth,
            height: isSuccess ? 44 : 56,
          }}
          transition={mergeSpring}
          className="relative flex items-center justify-center overflow-visible border-0 bg-transparent shadow-none"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSuccess ? (
              <motion.div
                key="merged-verified"
                initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.92 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex items-center gap-2 text-xs font-semibold tracking-tight text-emerald-700 dark:text-emerald-400"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500 dark:text-neutral-950">
                  <IconCheck className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
                </span>
                <span>{verifiedLabel}</span>
              </motion.div>
            ) : (
              <motion.div
                key="otp-slots"
                initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.9 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.16,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ gap: isError ? '0px' : `${slotGap}px` }}
                className="relative flex items-center justify-center px-2 py-1 transition-[gap] duration-200 ease-out"
              >
                {/* Single industry-standard hidden input covering all slots for instant typing, touch & SMS autofill */}
                <input
                  id={`${id}-input`}
                  name={name}
                  required={required}
                  ref={(el) => {
                    inputRef.current = el;
                    if (el && shouldFocusOnMountRef.current) {
                      shouldFocusOnMountRef.current = false;
                      requestAnimationFrame(() => {
                        el.focus();
                      });
                    }
                  }}
                  type={mask ? 'password' : 'text'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  maxLength={length}
                  value={code}
                  disabled={disabled}
                  readOnly={isVerifying || isMatched}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onChange={handleInputChange}
                  onPaste={handlePaste}
                  aria-describedby={`${id}-feedback`}
                  aria-invalid={isError}
                  className="absolute inset-0 z-20 h-full w-full cursor-text touch-manipulation bg-transparent text-base text-transparent caret-transparent opacity-0 outline-none select-none"
                />

                {Array.from({ length }).map((_, i) => {
                  const digit = code[i] || '';
                  const isActiveSlot = isFocused && activeSlot === i && status === 'idle';
                  const isFilled = digit !== '';

                  return (
                    <div
                      key={i}
                      aria-hidden="true"
                      style={{ width: `${slotWidth}px` }}
                      className={cn(
                        'relative flex h-12 shrink-0 items-center justify-center',
                        isError && i > 0 && '-ml-px'
                      )}
                    >
                      {isActiveSlot && (
                        <motion.div
                          layoutId={prefersReducedMotion ? undefined : `otp-focus-${id}`}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="pointer-events-none absolute inset-0 z-10 rounded-xl border-2 border-[#3a7bff] shadow-[0_0_0_3px_rgba(58,123,255,0.16)]"
                        />
                      )}

                      <div
                        className={cn(
                          'relative flex h-full w-full items-center justify-center overflow-hidden border transition-all duration-150',
                          isError
                            ? 'rounded-none border-red-500 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300'
                            : isMatched
                              ? 'rounded-xl border-2 border-emerald-500 bg-emerald-50/70 text-emerald-700 shadow-[0_0_0_3px_rgba(16,185,129,0.14)] dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : isActiveSlot
                                ? 'rounded-xl border-transparent bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white'
                                : isFilled
                                  ? 'rounded-xl border-neutral-300 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'
                                  : 'rounded-xl border-neutral-300/85 bg-neutral-50 text-neutral-900 dark:border-neutral-700/80 dark:bg-neutral-900/70 dark:text-white',
                          isError && i === 0 && 'rounded-l-xl',
                          isError && i === length - 1 && 'rounded-r-xl',
                          'shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.06)]'
                        )}
                      >
                        {/* Soft continuous left-to-right shimmer wave across fields while verifying */}
                        {isVerifying && !prefersReducedMotion && (
                          <motion.div
                            key={`shimmer-${i}`}
                            initial={{ x: '-120%', opacity: 0 }}
                            animate={{
                              x: ['-120%', '120%'],
                              opacity: [0, 1, 1, 0],
                            }}
                            transition={{
                              duration: 0.65,
                              repeat: Infinity,
                              repeatType: 'loop',
                              repeatDelay: 0.15,
                              delay: i * 0.06,
                              ease: 'easeInOut',
                            }}
                            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#3a7bff]/30 to-transparent dark:via-[#3a7bff]/40"
                          />
                        )}

                        <AnimatePresence mode="popLayout" initial={false}>
                          {digit && (
                            <motion.span
                              key={`${i}-${digit}`}
                              initial={{
                                opacity: 0,
                                y: prefersReducedMotion ? 0 : 7,
                                scale: prefersReducedMotion ? 1 : 0.85,
                              }}
                              animate={
                                isVerifying && !prefersReducedMotion
                                  ? {
                                      opacity: [1, 0.3, 1],
                                      y: 0,
                                      scale: 1,
                                    }
                                  : { opacity: 1, y: 0, scale: 1 }
                              }
                              exit={{
                                opacity: 0,
                                y: prefersReducedMotion ? 0 : -5,
                                scale: prefersReducedMotion ? 1 : 0.85,
                              }}
                              transition={
                                isVerifying && !prefersReducedMotion
                                  ? {
                                      opacity: {
                                        duration: 0.6,
                                        repeat: Infinity,
                                        repeatDelay: 0.12,
                                        delay: i * 0.06,
                                        ease: 'easeInOut',
                                      },
                                    }
                                  : prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : { type: 'spring', stiffness: 450, damping: 28 }
                              }
                              className="pointer-events-none relative z-10 font-mono text-base font-semibold"
                            >
                              {mask ? '•' : digit}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Accessible feedback footer */}
      <div id={`${id}-feedback`} className="flex min-h-[20px] items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isError && (
            <motion.div
              key="error"
              role="alert"
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
              className="flex items-center gap-1.5 text-xs font-normal text-red-700 dark:text-red-400"
            >
              <IconAlertCircle className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
              <span>{effectiveError || 'Invalid code, try again'}</span>
            </motion.div>
          )}

          {status === 'idle' && hintText && (
            <motion.span
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs font-normal text-neutral-600 dark:text-neutral-400"
            >
              {hintText}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function KineticOtpInputDemo() {
  return (
    <div className="flex min-h-[360px] w-full items-center justify-center p-6">
      <KineticOtpInput />
    </div>
  );
}
