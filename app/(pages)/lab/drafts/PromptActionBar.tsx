'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  IconArrowUp,
  IconPaperclip,
  IconChevronDown,
  IconCheck,
  IconX,
  IconSparkles,
  IconPlayerStopFilled,
} from '@tabler/icons-react';

export interface AIModel {
  id: string;
  name: string;
  badge?: string;
  dotColor: string;
}

export interface PromptSuggestion {
  id: string;
  label: string;
  prompt: string;
}

export interface AttachedFile {
  id: string;
  name: string;
  size: string;
}

export interface PromptActionBarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  models?: AIModel[];
  defaultModelId?: string;
  onModelChange?: (model: AIModel) => void;
  suggestions?: PromptSuggestion[];
  placeholder?: string;
  maxLength?: number;
  onSubmit?: (payload: {
    prompt: string;
    model: AIModel;
    attachments: AttachedFile[];
  }) => Promise<void> | void;
  onStop?: () => void;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_MODELS: AIModel[] = [
  { id: 'claude-3-7', name: 'Claude 3.7', badge: 'Sonnet', dotColor: 'bg-[#d97757]' },
  { id: 'gpt-4o', name: 'GPT-4o', badge: 'Omni', dotColor: 'bg-emerald-600' },
  { id: 'gemini-2-5', name: 'Gemini 2.5', badge: 'Pro', dotColor: 'bg-blue-600' },
];

const DEFAULT_SUGGESTIONS: PromptSuggestion[] = [
  { id: 'fix', label: 'Fix bug', prompt: 'Find and fix the race condition in this hook: ' },
  { id: 'explain', label: 'Explain code', prompt: 'Walk me through how this component handles state: ' },
  { id: 'refactor', label: 'Refactor', prompt: 'Simplify this function while keeping edge-case guards: ' },
];

const MOCK_FILES: AttachedFile[] = [
  { id: 'f1', name: 'useAuth.ts', size: '4.2 KB' },
  { id: 'f2', name: 'schema.prisma', size: '2.8 KB' },
];

export function PromptActionBar({
  value,
  defaultValue = '',
  onChange,
  models = DEFAULT_MODELS,
  defaultModelId = DEFAULT_MODELS[0].id,
  onModelChange,
  suggestions = DEFAULT_SUGGESTIONS,
  placeholder = 'Ask anything or type / for commands...',
  maxLength,
  onSubmit,
  onStop,
  disabled = false,
  className,
}: PromptActionBarProps) {
  const isControlled = value !== undefined;
  const [internalPrompt, setInternalPrompt] = useState(defaultValue);
  const prompt = isControlled ? value : internalPrompt;

  const [selectedModelId, setSelectedModelId] = useState(defaultModelId);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const modelTriggerRef = useRef<HTMLButtonElement>(null);
  const generationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const id = useId();
  const prefersReducedMotion = useReducedMotion();

  const selectedModel = models.find((m) => m.id === selectedModelId) || models[0];
  const hasContent = prompt.trim().length > 0 || attachments.length > 0;

  const setPromptValue = (next: string) => {
    if (!isControlled) {
      setInternalPrompt(next);
    }
    onChange?.(next);
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [prompt]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setIsModelMenuOpen(false);
      }
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (generationTimerRef.current) clearTimeout(generationTimerRef.current);
    };
  }, []);

  const handleAttachMock = () => {
    const next = MOCK_FILES.find((f) => !attachments.some((a) => a.id === f.id));
    if (next) {
      setAttachments((prev) => [...prev, next]);
      setAnnouncement(`Attached ${next.name}`);
    }
    textareaRef.current?.focus();
  };

  const handleRemoveAttachment = (fileId: string, fileName: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== fileId));
    setAnnouncement(`Removed ${fileName}`);
    textareaRef.current?.focus();
  };

  const handleSelectSuggestion = (item: PromptSuggestion) => {
    setPromptValue(item.prompt);
    setIsFocused(true);
    setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(item.prompt.length, item.prompt.length);
      }
    }, 20);
  };

  const handleStop = () => {
    if (generationTimerRef.current) clearTimeout(generationTimerRef.current);
    setIsGenerating(false);
    setAnnouncement('Generation stopped');
    onStop?.();
    textareaRef.current?.focus();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (disabled || isGenerating || !hasContent) return;

    const currentPrompt = prompt.trim();
    const currentAttachments = [...attachments];

    setIsGenerating(true);
    setPromptValue('');
    setAttachments([]);
    setAnnouncement(`Sending prompt to ${selectedModel.name}`);

    try {
      if (onSubmit) {
        await onSubmit({
          prompt: currentPrompt,
          model: selectedModel,
          attachments: currentAttachments,
        });
        setIsGenerating(false);
      } else {
        generationTimerRef.current = setTimeout(() => {
          setIsGenerating(false);
          setAnnouncement('Response ready');
        }, 1200);
      }
    } catch {
      setIsGenerating(false);
      setAnnouncement('Failed to send prompt');
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      setIsModelMenuOpen(false);
      textareaRef.current?.blur();
      setIsFocused(false);
    }
  };

  const handleModelMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsModelMenuOpen(false);
      modelTriggerRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className={cn('w-full max-w-[460px] select-none', className)}>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      {/* Quick suggestion pills */}
      <AnimatePresence initial={false}>
        {!prompt && !isGenerating && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mb-2 flex flex-wrap items-center gap-1.5 px-1"
            role="group"
            aria-label="Prompt suggestions"
          >
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => handleSelectSuggestion(item)}
                className={cn(
                  'inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all',
                  'border border-neutral-300/80 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-900',
                  'dark:border-neutral-700/80 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-white',
                  'shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.06)]',
                  'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900',
                  'active:scale-[0.97]'
                )}
              >
                <IconSparkles className="h-3 w-3 text-neutral-600 dark:text-neutral-400" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Composer Card */}
      <form
        onSubmit={handleSubmit}
        className={cn(
          'relative flex flex-col rounded-2xl border bg-white p-2 transition-all duration-200 dark:bg-neutral-900',
          isFocused
            ? 'border-neutral-400 shadow-lg shadow-black/[0.04] dark:border-neutral-600 dark:shadow-black/30'
            : 'border-neutral-200 shadow-sm shadow-black/[0.02] dark:border-neutral-800 dark:shadow-black/20',
          'shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.08)]'
        )}
      >
        {/* Attached file chips */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-1.5 px-1.5 pt-1 pb-2">
                {attachments.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.92 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 py-0.5 pr-1 pl-2 text-[11px] dark:border-neutral-700 dark:bg-neutral-800/80"
                  >
                    <span className="font-mono font-medium text-neutral-800 dark:text-neutral-200">
                      {file.name}
                    </span>
                    <span className="text-[10px] text-neutral-600 dark:text-neutral-400">
                      {file.size}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(file.id, file.name)}
                      aria-label={`Remove ${file.name}`}
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white dark:focus-visible:ring-white"
                    >
                      <IconX className="h-3 w-3 stroke-[2.2]" aria-hidden="true" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expanding Textarea */}
        <label htmlFor={`${id}-textarea`} className="sr-only">
          AI prompt input
        </label>
        <textarea
          id={`${id}-textarea`}
          ref={textareaRef}
          rows={1}
          value={prompt}
          maxLength={maxLength}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => setPromptValue(e.target.value)}
          onKeyDown={handleTextareaKeyDown}
          placeholder={isGenerating ? 'Thinking...' : placeholder}
          className="w-full resize-none border-0 bg-transparent px-2 py-1.5 text-[13px] leading-relaxed text-neutral-900 placeholder:text-neutral-500 outline-none ring-0 focus:ring-0 dark:text-neutral-100 dark:placeholder:text-neutral-400"
        />

        {/* Bottom Action Toolbar */}
        <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            {/* Attach button */}
            <button
              type="button"
              disabled={disabled || attachments.length >= MOCK_FILES.length}
              onClick={handleAttachMock}
              aria-label="Attach context file"
              title="Attach file"
              className={cn(
                'flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors',
                'hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white',
                'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 focus-visible:outline-none dark:focus-visible:ring-white',
                'disabled:cursor-not-allowed disabled:opacity-40'
              )}
            >
              <IconPaperclip className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
            </button>

            {/* Model selector */}
            <div ref={modelMenuRef} className="relative" onKeyDown={handleModelMenuKeyDown}>
              <button
                ref={modelTriggerRef}
                type="button"
                disabled={disabled}
                onClick={() => setIsModelMenuOpen((prev) => !prev)}
                aria-expanded={isModelMenuOpen}
                aria-haspopup="listbox"
                aria-controls={`${id}-model-listbox`}
                aria-label={`Select AI model, current ${selectedModel.name}`}
                className={cn(
                  'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors',
                  'border border-neutral-300/80 bg-neutral-50 text-neutral-800 hover:bg-neutral-100',
                  'dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700/80',
                  'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 focus-visible:outline-none dark:focus-visible:ring-white'
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full', selectedModel.dotColor)} aria-hidden="true" />
                <span>{selectedModel.name}</span>
                <IconChevronDown
                  className={cn(
                    'h-3 w-3 text-neutral-600 transition-transform duration-150 dark:text-neutral-400',
                    isModelMenuOpen && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isModelMenuOpen && (
                  <motion.div
                    id={`${id}-model-listbox`}
                    role="listbox"
                    aria-label="AI Models"
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 4, scale: prefersReducedMotion ? 1 : 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 3, scale: prefersReducedMotion ? 1 : 0.97 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-full left-0 z-50 mb-1.5 flex min-w-[175px] flex-col rounded-xl border border-neutral-200 bg-white p-1 shadow-xl shadow-black/10 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/50"
                  >
                    {models.map((m) => {
                      const active = m.id === selectedModel.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setSelectedModelId(m.id);
                            onModelChange?.(m);
                            setIsModelMenuOpen(false);
                            setAnnouncement(`Model changed to ${m.name}`);
                            modelTriggerRef.current?.focus();
                          }}
                          className={cn(
                            'flex min-h-[28px] cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-[11px] transition-colors',
                            'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:focus-visible:ring-white',
                            active
                              ? 'bg-neutral-100 font-medium text-neutral-900 dark:bg-neutral-800 dark:text-white'
                              : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60'
                          )}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={cn('h-1.5 w-1.5 rounded-full', m.dotColor)} aria-hidden="true" />
                            <span>{m.name}</span>
                            {m.badge && (
                              <span className="text-[10px] text-neutral-600 dark:text-neutral-400">
                                {m.badge}
                              </span>
                            )}
                          </div>
                          {active && <IconCheck className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right side: char count + morphing submit/stop button */}
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {prompt.length > 0 && (
                <motion.span
                  initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: prefersReducedMotion ? 0 : 4 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
                  className="font-mono text-[10px] text-neutral-600 tabular-nums dark:text-neutral-400"
                >
                  {maxLength ? `${prompt.length}/${maxLength}` : prompt.length}
                </motion.span>
              )}
            </AnimatePresence>

            <motion.button
              type={isGenerating ? 'button' : 'submit'}
              onClick={isGenerating ? handleStop : undefined}
              disabled={!isGenerating && (!hasContent || disabled)}
              whileTap={(hasContent || isGenerating) && !prefersReducedMotion ? { scale: 0.93 } : undefined}
              aria-label={isGenerating ? 'Stop generating' : 'Send prompt'}
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-150',
                'focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900',
                isGenerating
                  ? 'cursor-pointer bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                  : hasContent
                    ? 'cursor-pointer bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200'
                    : 'cursor-not-allowed bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isGenerating ? (
                  <motion.div
                    key="stop"
                    initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.12 }}
                  >
                    <IconPlayerStopFilled className="h-3 w-3" aria-hidden="true" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="send"
                    initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.6 }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.12 }}
                  >
                    <IconArrowUp className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function PromptActionBarDemo() {
  return (
    <div className="flex min-h-[360px] w-full items-center justify-center p-6">
      <PromptActionBar />
    </div>
  );
}
