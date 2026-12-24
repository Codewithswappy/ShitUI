'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { ArrowUp, Square, Paperclip, X, AtSign, Slash, FileText, Image as ImageIcon } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.28, bounce: 0 } as const;

interface SuggestionItem {
  id: string;
  trigger: '/' | '@';
  label: string;
  description: string;
}

const SUGGESTIONS: SuggestionItem[] = [
  { id: 'summarize', trigger: '/', label: '/summarize', description: 'Condense selected context into key bullets' },
  { id: 'refactor', trigger: '/', label: '/refactor', description: 'Simplify and extract reusable helpers' },
  { id: 'tests', trigger: '/', label: '/tests', description: 'Generate unit tests for this module' },
  { id: 'docs', trigger: '@', label: '@docs', description: 'Reference documentation pages' },
  { id: 'design', trigger: '@', label: '@tokens', description: 'Include Tailwind & CSS theme tokens' },
  { id: 'components', trigger: '@', label: '@components', description: 'Search component registry' },
];

interface AttachmentChip {
  id: string;
  name: string;
  kind: 'file' | 'image';
}

export interface SmartPromptInputProps {
  onSubmit?: (value: string) => void;
  onStop?: () => void;
  streaming?: boolean;
  placeholder?: string;
  compact?: boolean;
  showTriggers?: boolean;
  className?: string;
}

export function SmartPromptInput({
  onSubmit,
  onStop,
  streaming,
  placeholder = 'Ask anything… Type / for commands or @ for context',
  compact = false,
  showTriggers = true,
  className,
}: SmartPromptInputProps) {
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = useState('');
  const [internalStreaming, setInternalStreaming] = useState(false);
  const [attachments, setAttachments] = useState<AttachmentChip[]>(
    compact ? [] : [{ id: '1', name: 'HeroCard.tsx', kind: 'file' }]
  );
  const [activeTrigger, setActiveTrigger] = useState<'/' | '@' | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const listboxId = React.useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const attachScrollRef = useRef<HTMLDivElement | null>(null);
  const [attachFade, setAttachFade] = useState({ left: false, right: false });
  const streamTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateAttachFade = useCallback(() => {
    const el = attachScrollRef.current;
    if (!el) {
      setAttachFade((prev) => (prev.left || prev.right ? { left: false, right: false } : prev));
      return;
    }
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setAttachFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    updateAttachFade();
    const el = attachScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateAttachFade);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateAttachFade, attachments]);

  const isStreaming = streaming ?? internalStreaming;

  const filteredSuggestions = activeTrigger
    ? SUGGESTIONS.filter((s) => s.trigger === activeTrigger)
    : [];

  useEffect(() => {
    setHighlightedIndex(0);
  }, [activeTrigger]);

  useEffect(() => {
    if (!activeTrigger) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setActiveTrigger(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [activeTrigger]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearTimeout(streamTimerRef.current);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    setValue(next);

    const lastChar = next.slice(-1);
    const lastWord = next.split(/\s/).pop() || '';
    if (lastWord.startsWith('/')) {
      setActiveTrigger('/');
    } else if (lastWord.startsWith('@')) {
      setActiveTrigger('@');
    } else if (lastChar === ' ' || next === '') {
      setActiveTrigger(null);
    }
  };

  const insertSuggestion = (item: SuggestionItem) => {
    const parts = value.split(/\s/);
    const last = parts[parts.length - 1] || '';
    if (last.startsWith(item.trigger)) {
      parts[parts.length - 1] = item.label;
      setValue(parts.join(' ') + ' ');
    } else {
      setValue((prev) => (prev ? `${prev.trimEnd()} ${item.label} ` : `${item.label} `));
    }
    setActiveTrigger(null);
    textareaRef.current?.focus();
  };

  const addMockAttachment = () => {
    const id = String(Date.now());
    const samples: Omit<AttachmentChip, 'id'>[] = [
      { name: 'tokens.css', kind: 'file' },
      { name: 'preview.png', kind: 'image' },
      { name: 'MotionSpec.md', kind: 'file' },
    ];
    const pick = samples[attachments.length % samples.length];
    setAttachments((prev) => [...prev, { id, ...pick }]);
    requestAnimationFrame(() => {
      const el = attachScrollRef.current;
      if (el) el.scrollTo({ left: el.scrollWidth, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSubmit = () => {
    if (isStreaming) {
      if (streamTimerRef.current) clearTimeout(streamTimerRef.current);
      setInternalStreaming(false);
      onStop?.();
      return;
    }
    if (!value.trim() && attachments.length === 0) return;

    const submitted = value.trim() || `${attachments.length} attachment(s)`;
    setValue('');
    setActiveTrigger(null);
    onSubmit?.(submitted);

    if (streaming === undefined) {
      setInternalStreaming(true);
      streamTimerRef.current = setTimeout(() => {
        setInternalStreaming(false);
      }, compact ? 900 : 1800);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (activeTrigger && filteredSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((i) => (i + 1) % filteredSuggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((i) => (i - 1 + filteredSuggestions.length) % filteredSuggestions.length);
        return;
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        insertSuggestion(filteredSuggestions[highlightedIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveTrigger(null);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = value.trim().length > 0 || attachments.length > 0 || isStreaming;

  return (
    <div ref={rootRef} className={cn('relative w-full max-w-lg', className)}>
      <AnimatePresence>
        {activeTrigger && filteredSuggestions.length > 0 && (
          <motion.div
            key={activeTrigger}
            id={listboxId}
            role="listbox"
            aria-label={activeTrigger === '/' ? 'Commands' : 'Mention context'}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.97, filter: 'blur(3px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 4,
                    scale: 0.98,
                    filter: 'blur(2px)',
                    transition: { duration: 0.12, ease: EASE_OUT },
                  }
            }
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ transformOrigin: 'bottom left' }}
            className="absolute right-0 bottom-full left-0 z-30 mb-2 overflow-hidden rounded-2xl bg-neutral-100/95 p-1.5 backdrop-blur-md dark:bg-neutral-800/95"
          >
            <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/80">
              {activeTrigger === '/' ? 'Commands' : 'Context'}
            </div>
            <div className="space-y-0.5">
              {filteredSuggestions.map((item, index) => {
                const isActive = index === highlightedIndex;
                return (
                  <motion.button
                    key={item.id}
                    id={`${listboxId}-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.14,
                      delay: prefersReducedMotion ? 0 : index * 0.025,
                      ease: EASE_OUT,
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => insertSuggestion(item)}
                    className={cn(
                      'relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-2.5 py-1.5 text-left [-webkit-tap-highlight-color:transparent]',
                      'transition-[color,transform] duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={prefersReducedMotion ? undefined : `smart-prompt-active-${listboxId}`}
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-[10px] bg-neutral-200/80 dark:bg-neutral-700/80"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        'relative z-[1] text-xs font-medium transition-colors duration-150',
                        isActive ? 'text-foreground' : 'text-foreground/85'
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="relative z-[1] truncate text-[11px] text-muted-foreground">
                      {item.description}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-2xl border-[0.5px] border-border/80 bg-neutral-50 px-3 pt-2 pb-1.5 shadow-none transition-[background-color,border-color] duration-150 focus-within:border-border focus-within:bg-background dark:bg-neutral-900 dark:focus-within:bg-neutral-900">
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="mb-2 overflow-hidden"
            >
              <div
                ref={attachScrollRef}
                onScroll={updateAttachFade}
                style={{
                  maskImage:
                    attachFade.left || attachFade.right
                      ? `linear-gradient(to right, ${
                          attachFade.left ? 'transparent 0px, black 18px' : 'black 0px'
                        }, ${
                          attachFade.right ? 'black calc(100% - 18px), transparent 100%' : 'black 100%'
                        })`
                      : undefined,
                  WebkitMaskImage:
                    attachFade.left || attachFade.right
                      ? `linear-gradient(to right, ${
                          attachFade.left ? 'transparent 0px, black 18px' : 'black 0px'
                        }, ${
                          attachFade.right ? 'black calc(100% - 18px), transparent 100%' : 'black 100%'
                        })`
                      : undefined,
                }}
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {attachments.map((chip) => (
                    <motion.span
                      key={chip.id}
                      layout={!prefersReducedMotion}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.86, filter: 'blur(2px)' }
                      }
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.86, filter: 'blur(2px)' }
                      }
                      transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-[0.5px] border-border/70 bg-background/85 px-2.5 py-0.5 text-[11px] text-foreground"
                    >
                      {chip.kind === 'image' ? (
                        <ImageIcon className="h-3 w-3 shrink-0 text-sky-500" aria-hidden="true" />
                      ) : (
                        <FileText className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                      )}
                      <span className="whitespace-nowrap">{chip.name}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachment(chip.id)}
                        aria-label={`Remove ${chip.name}`}
                        className="relative cursor-pointer rounded-full p-0.5 text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 after:absolute after:-inset-1 after:content-[''] hover:bg-muted hover:text-foreground active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <textarea
          ref={textareaRef}
          rows={compact ? 1 : 2}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Message prompt"
          aria-expanded={Boolean(activeTrigger && filteredSuggestions.length > 0)}
          aria-haspopup="listbox"
          aria-controls={activeTrigger && filteredSuggestions.length > 0 ? listboxId : undefined}
          aria-activedescendant={
            activeTrigger && filteredSuggestions[highlightedIndex]
              ? `${listboxId}-${filteredSuggestions[highlightedIndex].id}`
              : undefined
          }
          placeholder={placeholder}
          className={cn(
            'w-full resize-none bg-transparent text-base sm:text-xs leading-relaxed text-foreground placeholder:text-xs placeholder:text-muted-foreground focus:outline-none',
            compact ? 'min-h-[34px]' : 'min-h-[56px]'
          )}
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={addMockAttachment}
              aria-label="Attach file"
              className="inline-flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Paperclip className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
            {showTriggers && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTrigger((t) => (t === '/' ? null : '/'))}
                  aria-label="Insert slash command"
                  aria-pressed={activeTrigger === '/'}
                  className={cn(
                    'inline-flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    activeTrigger === '/' && 'bg-background text-foreground'
                  )}
                >
                  <Slash className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTrigger((t) => (t === '@' ? null : '@'))}
                  aria-label="Mention context"
                  aria-pressed={activeTrigger === '@'}
                  className={cn(
                    'inline-flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    activeTrigger === '@' && 'bg-background text-foreground'
                  )}
                >
                  <AtSign className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSend}
            aria-label={isStreaming ? 'Stop generating' : 'Send prompt'}
            className={cn(
              'flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 cursor-pointer items-center justify-center rounded-full [-webkit-tap-highlight-color:transparent]',
              'transition-[background-color,color,opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.95]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:cursor-not-allowed disabled:bg-muted-foreground/25 disabled:text-muted-foreground/60',
              isStreaming
                ? 'bg-rose-600 text-white'
                : 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]'
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isStreaming ? (
                <motion.span
                  key="stop"
                  initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                  className="inline-flex items-center"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  initial={prefersReducedMotion ? false : { scale: 0.7, y: 2, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.7, y: -2, opacity: 0 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                  className="inline-flex items-center"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </div>
  );
}
