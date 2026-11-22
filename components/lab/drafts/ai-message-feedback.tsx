'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  IconCopy,
  IconCheck,
  IconRefresh,
  IconThumbUp,
  IconThumbUpFilled,
  IconThumbDown,
  IconThumbDownFilled,
  IconVolume,
  IconChevronLeft,
  IconChevronRight,
  IconX,
  IconHeartFilled,
  IconArrowUpRight,
} from '@tabler/icons-react';

export type FeedbackType = 'up' | 'down' | null;

export interface FeedbackData {
  type: 'up' | 'down';
  reasons?: string[];
  comment?: string;
}

export interface HeartParticle {
  id: string;
  size: number;
  peakX: number;
  peakY: number;
  endX: number;
  endY: number;
  peakOpacity: number;
  initialRotate: number;
  endRotate: number;
  duration: number;
  delay: number;
  color: string;
}

export interface AIMessageFeedbackProps {
  content?: string;
  versions?: string[] | number;
  currentVersion?: number;
  onVersionChange?: (index: number) => void;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
  onFeedback?: (data: FeedbackData | null) => void;
  reasons?: string[];
  showSpeak?: boolean;
  className?: string;
}

export type MessageFeedbackProps = AIMessageFeedbackProps;
export type AiMessageFeedbackProps = AIMessageFeedbackProps;

const DEFAULT_FEEDBACK_REASONS = [
  'Not accurate',
  'Too long',
  "Didn't follow instructions",
  'Other',
];

export function createHeartsBurst(burstId: number): HeartParticle[] {
  const HEARTS_CONFIG = [
    { size: 13, peakX: -14, peakY: -22, endX: -20, endY: 36, peakOpacity: 0.95, initialRotate: -8, endRotate: 12, duration: 1.25, delay: 0, color: '#ef4444' },
    { size: 9, peakX: 15, peakY: -16, endX: 22, endY: 42, peakOpacity: 0.42, initialRotate: 10, endRotate: -14, duration: 1.4, delay: 0.04, color: '#f43f5e' },
    { size: 15, peakX: -5, peakY: -26, endX: -9, endY: 32, peakOpacity: 0.9, initialRotate: -4, endRotate: 8, duration: 1.2, delay: 0.02, color: '#dc2626' },
    { size: 8.5, peakX: 9, peakY: -20, endX: 14, endY: 46, peakOpacity: 0.38, initialRotate: 6, endRotate: -10, duration: 1.45, delay: 0.06, color: '#fb7185' },
    { size: 11, peakX: -18, peakY: -15, endX: -12, endY: 39, peakOpacity: 0.52, initialRotate: -12, endRotate: 10, duration: 1.35, delay: 0.08, color: '#f87171' },
    { size: 13.5, peakX: 13, peakY: -23, endX: 19, endY: 34, peakOpacity: 0.88, initialRotate: 8, endRotate: -8, duration: 1.3, delay: 0.03, color: '#e11d48' },
  ];

  return HEARTS_CONFIG.map((cfg, i) => ({
    ...cfg,
    id: `${burstId}-${i}`,
  }));
}

function ActionTooltip({
  label,
  children,
  forceVisible = false,
}: {
  label: string;
  children: React.ReactNode;
  forceVisible?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches) {
      setIsTouchDevice(true);
    }
  }, []);

  const show = forceVisible || (!isTouchDevice && isHovered);

  return (
    <div
      className="relative flex items-center justify-center"
      onMouseEnter={() => !isTouchDevice && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => !isTouchDevice && setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onTouchStart={() => setIsTouchDevice(true)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 3, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.92 }}
            transition={{ duration: 0.13, ease: 'easeOut' }}
            className="pointer-events-none absolute bottom-full mb-1.5 z-30 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-white shadow-xs dark:bg-neutral-100 dark:text-neutral-900 select-none"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AIMessageFeedback({
  content = '',
  versions = 1,
  currentVersion = 0,
  onVersionChange,
  onRegenerate,
  isRegenerating = false,
  onFeedback,
  reasons = DEFAULT_FEEDBACK_REASONS,
  showSpeak = true,
  className,
}: AIMessageFeedbackProps) {
  const [vote, setVote] = useState<FeedbackType>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; particles: HeartParticle[] }[]>([]);
  const [thumbsClickCount, setThumbsClickCount] = useState(0);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const versionCount =
    typeof versions === 'number'
      ? Math.max(1, versions)
      : Array.isArray(versions)
        ? Math.max(1, versions.length)
        : 1;

  const announce = (msg: string) => {
    setStatusAnnouncement((prev) => (prev === msg ? `${msg} ` : msg));
  };

  const handleCopy = async () => {
    if (!content) return;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(content);
        setIsCopied(true);
        announce('Copied to clipboard');
        setTimeout(() => setIsCopied(false), 2000);
      }
    } catch {
      announce('Failed to copy');
    }
  };

  const triggerHearts = useCallback(() => {
    const burstId = Date.now() + Math.random();
    const particles = createHeartsBurst(burstId);
    setBursts((prev) => [...prev.slice(-5), { id: burstId, particles }]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 1600);
  }, []);

  const handleThumbsUp = () => {
    setVote('up');
    setIsFeedbackOpen(false);
    setThumbsClickCount((prev) => prev + 1);
    triggerHearts();
    onFeedback?.({ type: 'up' });
    announce('Marked as good response');
  };

  const handleThumbsDown = () => {
    if (vote === 'down' && isFeedbackOpen) {
      setIsFeedbackOpen(false);
    } else {
      setVote('down');
      setIsFeedbackOpen(true);
      announce('Opened feedback panel');
    }
  };

  const handleToggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const handleSendFeedback = () => {
    onFeedback?.({
      type: 'down',
      reasons: selectedReasons,
      comment: selectedReasons.includes('Other') && otherText.trim() ? otherText.trim() : undefined,
    });
    setIsSubmitted(true);
    announce('Feedback sent');
    setTimeout(() => {
      setIsFeedbackOpen(false);
      setIsSubmitted(false);
      setSelectedReasons([]);
      setOtherText('');
    }, 1200);
  };

  const handleSpeakToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      announce('Stopped speaking');
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(content);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      announce('Reading response aloud');
    }
  };

  return (
    <div className={cn('flex flex-col w-full', className)}>
      <span className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </span>

      <div className="flex items-center justify-between w-full text-neutral-400 select-none">
        <div className="flex items-center gap-1 sm:gap-0.5">
          <ActionTooltip label={isCopied ? 'Copied!' : 'Copy'} forceVisible={isCopied}>
            <motion.button
              whileTap={{ scale: 0.88 }}
              type="button"
              onClick={handleCopy}
              aria-label={isCopied ? 'Copied to clipboard' : 'Copy response'}
              className={cn(
                'relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 sm:before:inset-0 before:content-[\'\']',
                isCopied && 'text-emerald-600 dark:text-emerald-400'
              )}
            >
              {isCopied ? (
                <IconCheck className="h-4 w-4" stroke={2.2} />
              ) : (
                <IconCopy className="h-4 w-4" stroke={1.8} />
              )}
            </motion.button>
          </ActionTooltip>

          {onRegenerate && (
            <ActionTooltip label="Regenerate">
              <motion.button
                whileTap={{ scale: 0.85, rotate: -25 }}
                type="button"
                onClick={onRegenerate}
                disabled={isRegenerating}
                aria-label={isRegenerating ? 'Regenerating...' : 'Regenerate response'}
                className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 sm:before:inset-0 before:content-['']"
              >
                <motion.div
                  animate={isRegenerating ? { rotate: 360 } : { rotate: 0 }}
                  transition={isRegenerating ? { repeat: Infinity, duration: 0.8, ease: 'linear' } : { duration: 0.3 }}
                  className="flex items-center justify-center"
                >
                  <IconRefresh className="h-4 w-4" stroke={1.8} />
                </motion.div>
              </motion.button>
            </ActionTooltip>
          )}

          <div className="relative inline-flex items-center justify-center">
            <ActionTooltip label="Good response">
              <motion.button
                key={`thumb-bounce-${thumbsClickCount}`}
                whileTap={{ scale: 0.8 }}
                animate={
                  vote === 'up'
                    ? { scale: [1, 1.35, 0.9, 1.05, 1], rotate: [0, -14, 6, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.35, ease: [0.175, 0.885, 0.32, 1.275] }}
                type="button"
                onClick={handleThumbsUp}
                aria-pressed={vote === 'up'}
                aria-label="Good response"
                className={cn(
                  'relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 sm:before:inset-0 before:content-[\'\']',
                  vote === 'up'
                    ? 'text-red-500 hover:text-red-600 dark:text-red-500 dark:hover:text-red-400'
                    : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                )}
              >
                {vote === 'up' ? (
                  <IconThumbUpFilled className="h-4 w-4 text-red-500 fill-red-500" />
                ) : (
                  <IconThumbUp className="h-4 w-4" stroke={1.8} />
                )}
              </motion.button>
            </ActionTooltip>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-30">
              {bursts.map((burst) => (
                <div key={burst.id} className="absolute inset-0 flex items-center justify-center">
                  {burst.particles.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{
                        x: 0,
                        y: 0,
                        scale: 0.15,
                        opacity: 0,
                        rotate: p.initialRotate,
                      }}
                      animate={{
                        x: [0, p.peakX, p.endX],
                        y: [0, p.peakY, p.endY],
                        scale: [0.15, 1.15, 1, 0.75],
                        opacity: [0, p.peakOpacity, p.peakOpacity * 0.85, 0],
                        rotate: [p.initialRotate, (p.initialRotate + p.endRotate) / 2, p.endRotate],
                      }}
                      transition={{
                        duration: p.duration,
                        ease: [0.25, 0.1, 0.25, 1],
                        delay: p.delay,
                      }}
                      style={{
                        position: 'absolute',
                        color: p.color,
                        transformOrigin: 'center center',
                      }}
                    >
                      <IconHeartFilled size={p.size} />
                    </motion.span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <ActionTooltip label="Bad response">
            <motion.button
              whileTap={{ scale: 0.8 }}
              animate={
                vote === 'down'
                  ? { scale: [1, 1.35, 0.9, 1.05, 1], rotate: [0, 14, -6, 0] }
                  : { scale: 1, rotate: 0 }
              }
              transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
              type="button"
              onClick={handleThumbsDown}
              aria-pressed={vote === 'down'}
              aria-expanded={isFeedbackOpen}
              aria-label="Bad response"
              className={cn(
                'relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 sm:before:inset-0 before:content-[\'\']',
                vote === 'down'
                  ? 'text-neutral-900 dark:text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
              )}
            >
              {vote === 'down' ? (
                <IconThumbDownFilled className="h-4 w-4" />
              ) : (
                <IconThumbDown className="h-4 w-4" stroke={1.8} />
              )}
            </motion.button>
          </ActionTooltip>

          {showSpeak && (
            <ActionTooltip label={isSpeaking ? 'Stop speaking' : 'Read aloud'}>
              <motion.button
                whileTap={{ scale: 0.88 }}
                type="button"
                onClick={handleSpeakToggle}
                aria-pressed={isSpeaking}
                aria-label={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                className={cn(
                  'relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1 sm:before:inset-0 before:content-[\'\']',
                  isSpeaking
                    ? 'text-neutral-900 dark:text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
                )}
              >
                {isSpeaking ? (
                  <div className="flex h-4 w-4 items-center justify-center gap-[2px]">
                    <motion.span
                      animate={{ height: ['4px', '12px', '6px', '11px', '4px'] }}
                      transition={{ repeat: Infinity, duration: 1.05, ease: 'easeInOut' }}
                      className="w-[2px] rounded-full bg-current"
                    />
                    <motion.span
                      animate={{ height: ['7px', '4px', '15px', '8px', '7px'] }}
                      transition={{ repeat: Infinity, duration: 0.95, delay: 0.1, ease: 'easeInOut' }}
                      className="w-[2px] rounded-full bg-current"
                    />
                    <motion.span
                      animate={{ height: ['12px', '6px', '5px', '14px', '12px'] }}
                      transition={{ repeat: Infinity, duration: 1.15, delay: 0.05, ease: 'easeInOut' }}
                      className="w-[2px] rounded-full bg-current"
                    />
                    <motion.span
                      animate={{ height: ['5px', '13px', '8px', '4px', '5px'] }}
                      transition={{ repeat: Infinity, duration: 1.0, delay: 0.15, ease: 'easeInOut' }}
                      className="w-[2px] rounded-full bg-current"
                    />
                  </div>
                ) : (
                  <IconVolume className="h-4 w-4" stroke={1.8} />
                )}
              </motion.button>
            </ActionTooltip>
          )}
        </div>

        {versionCount > 1 && (
          <div className="flex items-center gap-1 rounded-md px-1 py-0.5 select-none touch-manipulation">
            <button
              type="button"
              disabled={currentVersion <= 0}
              onClick={() => onVersionChange?.(Math.max(0, currentVersion - 1))}
              aria-label="Previous version"
              className="relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 disabled:opacity-25 disabled:cursor-default disabled:hover:bg-transparent transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1.5 sm:before:inset-0 before:content-['']"
            >
              <IconChevronLeft className="h-4 w-4" stroke={2} />
            </button>

            <div className="flex h-5 items-center justify-center text-xs tracking-tight tabular-nums text-neutral-800 dark:text-neutral-200 select-none px-0.5">
              <div className="relative flex h-5 min-w-[9px] items-center justify-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={currentVersion}
                    initial={{ y: 6, opacity: 0, filter: 'blur(1.5px)' }}
                    animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                    exit={{ y: -6, opacity: 0, filter: 'blur(1.5px)' }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block"
                  >
                    {currentVersion + 1}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-neutral-400 dark:text-neutral-500 px-px">/</span>
              <span>{versionCount}</span>
            </div>

            <button
              type="button"
              disabled={currentVersion >= versionCount - 1}
              onClick={() => onVersionChange?.(Math.min(versionCount - 1, currentVersion + 1))}
              aria-label="Next version"
              className="relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 disabled:opacity-25 disabled:cursor-default disabled:hover:bg-transparent transition-colors outline-none focus:outline-none ring-0 focus:ring-0 active:outline-none touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1.5 sm:before:inset-0 before:content-['']"
            >
              <IconChevronRight className="h-4 w-4" stroke={2} />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isFeedbackOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{
              height: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.2, ease: 'easeOut' },
              y: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
            }}
            className="overflow-hidden w-full"
          >
            <div className="pt-2">
              <div className="w-full rounded-2xl bg-neutral-100 dark:bg-neutral-900 p-4 border-[0.5px] border-black/10 dark:border-white/10">
                {isSubmitted ? (
                  <div className="flex items-center gap-2 py-1 text-emerald-600 dark:text-emerald-400">
                    <IconCheck className="h-4 w-4" stroke={2.4} />
                    <span className="text-xs font-medium">Thanks for your feedback!</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
                        What went wrong?
                      </h4>
                      <button
                        type="button"
                        onClick={() => setIsFeedbackOpen(false)}
                        aria-label="Close feedback"
                        className="relative flex h-6 w-6 cursor-pointer items-center justify-center rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors outline-none focus:outline-none ring-0 touch-manipulation [-webkit-tap-highlight-color:transparent] before:absolute before:-inset-1.5 sm:before:inset-0 before:content-['']"
                      >
                        <IconX className="h-3.5 w-3.5" stroke={2} />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {reasons.map((reason) => {
                          const isSelected = selectedReasons.includes(reason);
                          return (
                            <button
                              key={reason}
                              type="button"
                              onClick={() => handleToggleReason(reason)}
                              className={cn(
                                'rounded-lg px-2 py-1 text-[10px] font-medium transition-colors shadow-xs ring-1 ring-black/5 dark:ring-white/10 cursor-pointer touch-manipulation [-webkit-tap-highlight-color:transparent] select-none',
                                isSelected
                                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                                    : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-750'
                              )}
                            >
                              {reason}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={selectedReasons.length === 0}
                        onClick={handleSendFeedback}
                        aria-label="Submit feedback"
                        className={cn(
                          'rounded-full p-2 text-xs font-medium transition-all border-0 shadow-xs shadow-black/10 dark:shadow-white/5 ring-1 ring-black/5 dark:ring-white/20 touch-manipulation [-webkit-tap-highlight-color:transparent]',
                          selectedReasons.length > 0
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 cursor-pointer'
                            : 'bg-neutral-200 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500 cursor-not-allowed'
                        )}
                      >
                        <IconArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>

                    <AnimatePresence>
                      {selectedReasons.includes('Other') && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.16 }}
                          className="overflow-hidden pt-1"
                        >
                          <input
                            type="text"
                            value={otherText}
                            onChange={(e) => setOtherText(e.target.value)}
                            placeholder="Tell us more (optional)..."
                            className="w-full rounded-sm bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 outline-none border-0 shadow-none"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function WordByWordText({
  text,
  versionKey,
  className,
}: {
  text: string;
  versionKey: string | number;
  className?: string;
}) {
  const words = useMemo(() => text.split(' '), [text]);

  return (
    <div key={versionKey} className={cn('leading-relaxed', className)}>
      {words.map((word, i) => (
        <motion.span
          key={`${versionKey}-${i}-${word}`}
          initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.24,
            delay: Math.min(i * 0.016, 0.42),
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}

export const MessageText = WordByWordText;
export const AiMessageFeedback = AIMessageFeedback;
export const AIMessageActions = AIMessageFeedback;
export const MessageActions = AIMessageFeedback;
export const MessageFeedback = AIMessageFeedback;

const REGENERATE_VERSIONS = [
  'Version 2.4 adds shared workspaces, cuts sync time in half and fixes the export bug on Windows.',
  'Release 2.4 introduces collaborative team workspaces, accelerates background data sync by 50%, and patches critical Windows export stability issues.',
  'Key highlights in v2.4 include multi-user shared folders, 2x faster cloud synchronization, and a permanent fix for Windows export crashes.',
  'The 2.4 update rolls out real-time team workspaces, cuts synchronization latency in half, and eliminates the Windows file export failure.',
];

export function AIMessageFeedbackDemo() {
  const [versionIndex, setVersionIndex] = useState(0);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      setVersionIndex((prev) => (prev + 1) % REGENERATE_VERSIONS.length);
      setIsRegenerating(false);
    }, 380);
  };

  const currentText = REGENERATE_VERSIONS[versionIndex];

  return (
    <div className="w-full flex flex-col items-center justify-center py-6 sm:py-12 px-4 select-none">
      <div className="w-full max-w-[540px] flex flex-col gap-4">
        <div className="self-end max-w-[85%]">
          <div className="rounded-2xl bg-[#f4f4f5] dark:bg-neutral-800 px-4 py-2 text-[13.5px] font-normal leading-relaxed text-neutral-800 dark:text-neutral-200">
            Summarize the 2.4 release notes in one sentence.
          </div>
        </div>

        <div className="self-start w-full flex flex-col gap-2">
          <div className="flex items-center gap-1.5 pt-1">
            <span className="h-2 w-2 rounded-full bg-[#d97757]" />
            <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400">
              Opus 5.5
            </span>
          </div>

          <WordByWordText
            versionKey={versionIndex}
            text={currentText}
            className="text-[13.5px] leading-relaxed text-neutral-800 dark:text-neutral-200"
          />

          <div className="pt-1">
            <AIMessageFeedback
              content={currentText}
              versions={REGENERATE_VERSIONS.length}
              currentVersion={versionIndex}
              onVersionChange={setVersionIndex}
              onRegenerate={handleRegenerate}
              isRegenerating={isRegenerating}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIMessageFeedbackDemo;
export const MessageFeedbackDemo = AIMessageFeedbackDemo;
