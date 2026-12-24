'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Copy, Check, RotateCcw, ThumbsUp, ThumbsDown, Pencil } from 'lucide-react';
import { Bubble, BubbleContent, BubbleGroup, BubbleMeta, BubbleReactions } from './MessageBubble';
import { Avatar, AvatarFallback, AvatarImage, AvatarBadge } from './Avatar';
import { ThinkingOrb } from './ThinkingOrb';
import { Badge } from './StatusBadge';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MessageAlignContext = createContext<'start' | 'end'>('start');

export function Message({
  role,
  align,
  children,
  className,
}: {
  role?: 'user' | 'assistant';
  align?: 'start' | 'end';
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedAlign: 'start' | 'end' = align ?? (role === 'user' ? 'end' : 'start');

  return (
    <MessageAlignContext.Provider value={resolvedAlign}>
      <motion.div
        data-slot="message"
        data-align={resolvedAlign}
        layout={prefersReducedMotion ? false : 'position'}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className={cn(
          'group/message group/msg flex w-full min-w-0 gap-2.5',
          resolvedAlign === 'end' ? 'flex-row-reverse justify-start' : 'flex-row justify-start',
          className
        )}
      >
        {resolvedAlign === 'end' && role === 'user' && typeof children === 'string' ? (
          <Bubble align="end" variant="default">
            <BubbleContent>{children}</BubbleContent>
          </Bubble>
        ) : (
          children
        )}
      </motion.div>
    </MessageAlignContext.Provider>
  );
}

export function MessageGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex flex-col gap-1.5', className)}>{children}</div>;
}

export function MessageAvatar({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex w-7 shrink-0 items-end pb-0.5', className)} aria-hidden="true">
      {children}
    </div>
  );
}

export function MessageContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const align = useContext(MessageAlignContext);

  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col space-y-2 break-words text-xs leading-relaxed text-foreground',
        align === 'end' ? 'items-end' : 'items-start',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-[11px] font-medium text-muted-foreground',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const align = useContext(MessageAlignContext);

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-[11px] text-muted-foreground',
        align === 'end' ? 'justify-end' : 'justify-start',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex items-center gap-0.5 pt-0.5', className)}>{children}</div>;
}

export function MessageAction({
  label,
  active,
  onClick,
  children,
  className,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-8 sm:min-h-7 min-w-8 sm:min-w-7 cursor-pointer items-center justify-center rounded-full px-1.5 text-[11px] text-muted-foreground [-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-muted/70 hover:text-foreground active:scale-[0.96]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        active && 'text-foreground',
        className
      )}
    >
      {children}
    </button>
  );
}

export function MessageCopyButton({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Copied message' : 'Copy message'}
        className={cn(
          'group inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-normal text-muted-foreground',
          'opacity-0 transition-[opacity,background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover/msg:opacity-100 group-focus-within/msg:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
          'hover:bg-muted/70 hover:text-foreground active:scale-[0.96] [-webkit-tap-highlight-color:transparent]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          copied && 'opacity-100',
          className
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
            >
              <Check className="h-3 w-3 stroke-[2]" aria-hidden="true" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Copy className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Message copied to clipboard' : ''}
      </span>
    </>
  );
}

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

const DEMO_TABS = [
  'Conversation',
  'Streaming & Thinking',
  'Grouped',
  'With Bubble',
  'Actions & Copy',
  'Receipts & Meta',
] as const;

type DemoTab = (typeof DEMO_TABS)[number];

const REPLY_VERSIONS = [
  'Updated the edge middleware to cache static locale lookups for 5 minutes.',
  'Switched the edge middleware to stale-while-revalidate with a 5-minute TTL.',
  'Added regional edge caching for static locale lookups, cutting p95 by 38%.',
] as const;

export default function ChatMessageDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [tab, setTab] = useState<DemoTab>('Conversation');
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [regenCount, setRegenCount] = useState(0);
  const [thinking, setThinking] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedReply, setEditedReply] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [promptText, setPromptText] = useState(
    'Hover or focus this message to reveal actions.'
  );
  const [promptDraft, setPromptDraft] = useState('');
  const [retried, setRetried] = useState(false);

  const reply = editedReply ?? REPLY_VERSIONS[regenCount % REPLY_VERSIONS.length];

  const handleRegenerate = () => {
    setEditedReply(null);
    setEditing(false);
    setRegenCount((c) => c + 1);
  };

  const startEdit = () => {
    setDraft(reply);
    setEditing(true);
  };

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (trimmed) setEditedReply(trimmed);
    setEditing(false);
  };

  const startPromptEdit = () => {
    setPromptDraft(promptText);
    setEditingPrompt(true);
  };

  const savePromptEdit = () => {
    const trimmed = promptDraft.trim();
    if (trimmed) setPromptText(trimmed);
    setEditingPrompt(false);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = DEMO_TABS.indexOf(tab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setTab(DEMO_TABS[(idx + 1) % DEMO_TABS.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setTab(DEMO_TABS[(idx - 1 + DEMO_TABS.length) % DEMO_TABS.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setTab(DEMO_TABS[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      setTab(DEMO_TABS[DEMO_TABS.length - 1]);
    }
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-5 p-4">
      <div
        role="tablist"
        aria-label="Message examples"
        onKeyDown={handleTabKeyDown}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        {DEMO_TABS.map((item) => {
          const isSelected = tab === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setTab(item)}
              className={cn(
                'relative min-h-8 sm:min-h-7 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-normal [-webkit-tap-highlight-color:transparent]',
                'transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isSelected
                  ? 'text-background'
                  : 'bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : 'message-tab-pill'}
                  transition={{ type: 'spring', duration: 0.22, bounce: 0 }}
                  className="absolute inset-0 rounded-full bg-foreground"
                />
              )}
              <span className="relative z-[1]">{item}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.15, ease: EASE_OUT }}
          className="flex min-h-[160px] w-full flex-col justify-center gap-4"
        >
          {tab === 'Conversation' && (
            <div className="flex flex-col gap-5">
              <Message align="end">
                <MessageContent>
                  <Bubble align="end" variant="default">
                    <BubbleContent>How did you reduce middleware latency?</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>

              <Message align="start">
                <MessageContent>
                  <MessageHeader>
                    <Avatar size="sm">
                      <AvatarImage src={NOTIONIST('Avery')} alt="Assistant" />
                      <AvatarFallback>AI</AvatarFallback>
                      <AvatarBadge aria-label="Online" />
                    </Avatar>
                    <span className="text-foreground">Assistant</span>
                  </MessageHeader>
                  <Bubble align="start" variant="ghost">
                    <BubbleContent>{reply}</BubbleContent>
                  </Bubble>
                  <MessageFooter>
                    <MessageActions>
                      <MessageCopyButton value={reply} className="opacity-100" />
                      <MessageAction
                        label="Helpful"
                        active={feedback === 'up'}
                        onClick={() => setFeedback((f) => (f === 'up' ? null : 'up'))}
                      >
                        <motion.span
                          key={feedback === 'up' ? 'up-on' : 'up-off'}
                          initial={prefersReducedMotion ? false : { scale: 0.78, y: 2 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center"
                        >
                          <ThumbsUp
                            className="h-3 w-3 stroke-[1.75]"
                            fill={feedback === 'up' ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </motion.span>
                      </MessageAction>
                      <MessageAction
                        label="Not helpful"
                        active={feedback === 'down'}
                        onClick={() => setFeedback((f) => (f === 'down' ? null : 'down'))}
                      >
                        <motion.span
                          key={feedback === 'down' ? 'down-on' : 'down-off'}
                          initial={prefersReducedMotion ? false : { scale: 0.78, y: -2 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center"
                        >
                          <ThumbsDown
                            className="h-3 w-3 stroke-[1.75]"
                            fill={feedback === 'down' ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </motion.span>
                      </MessageAction>
                    </MessageActions>
                    <AnimatePresence mode="wait">
                      {feedback && (
                        <motion.span
                          key={feedback}
                          initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4 }}
                          transition={{ duration: 0.14, ease: EASE_OUT }}
                          className="text-[10px] text-muted-foreground"
                        >
                          {feedback === 'up' ? 'Marked helpful' : 'Feedback noted'}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </MessageFooter>
                </MessageContent>
              </Message>

              <div className="border-t border-border/50 pt-4">
                <Message align="start">
                  <MessageAvatar>
                    <Avatar size="sm">
                      <AvatarImage src={NOTIONIST('Maya')} alt="Maya" />
                      <AvatarFallback>MY</AvatarFallback>
                    </Avatar>
                  </MessageAvatar>
                  <MessageContent>
                    <Bubble align="start" variant="secondary">
                      <BubbleContent>
                        Human chat style: avatar aligned at the bottom beside the bubble.
                      </BubbleContent>
                      <BubbleReactions role="img" aria-label="Reactions: thumbs up, 2">
                        <span>👍</span>
                        <span className="text-[10px] tabular-nums text-muted-foreground">2</span>
                      </BubbleReactions>
                    </Bubble>
                  </MessageContent>
                </Message>
              </div>
            </div>
          )}

          {tab === 'Streaming & Thinking' && (
            <div className="flex flex-col gap-5">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setThinking((t) => !t)}
                  className="min-h-8 sm:min-h-7 cursor-pointer rounded-full bg-muted/70 px-3 py-1 text-[11px] text-foreground transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {thinking ? 'Switch to completed reply' : 'Replay thinking state'}
                </button>
              </div>

              <Message align="start">
                <MessageContent>
                  <MessageHeader>
                    <ThinkingOrb state={thinking ? 'solving' : 'breathing'} size={20} />
                    <span className="text-foreground">Assistant</span>
                    <Badge variant={thinking ? 'secondary' : 'success'} className="h-4.5 px-1.5 text-[10px]">
                      {thinking ? 'Thinking' : 'Done'}
                    </Badge>
                  </MessageHeader>
                  <AnimatePresence mode="wait" initial={false}>
                    {thinking ? (
                      <motion.div
                        key="thinking"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.14, ease: EASE_OUT }}
                      >
                        <Bubble align="start" variant="muted">
                          <BubbleContent>Inspecting edge cache headers and TTL rules…</BubbleContent>
                        </Bubble>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="done"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                        transition={{ duration: 0.14, ease: EASE_OUT }}
                        className="w-full space-y-2"
                      >
                        <Bubble align="start" variant="ghost">
                          <BubbleContent>
                            Added <code className="rounded bg-muted px-1 py-0.5 text-[11px]">s-maxage=300</code> to static locale lookups, cutting p95 latency by 42%.
                          </BubbleContent>
                        </Bubble>
                        <MessageFooter>
                          <MessageActions>
                            <MessageCopyButton value="Added s-maxage=300 to static locale lookups, cutting p95 latency by 42%." className="opacity-100" />
                          </MessageActions>
                        </MessageFooter>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </MessageContent>
              </Message>
            </div>
          )}

          {tab === 'Grouped' && (
            <div className="flex flex-col gap-5">
              <Message align="start">
                <MessageAvatar>
                  <Avatar size="sm">
                    <AvatarImage src={NOTIONIST('Maya')} alt="Maya" />
                    <AvatarFallback>MY</AvatarFallback>
                  </Avatar>
                </MessageAvatar>
                <MessageContent>
                  <BubbleGroup>
                    <Bubble align="start" variant="secondary">
                      <BubbleContent>I grouped two replies under one avatar.</BubbleContent>
                    </Bubble>
                    <Bubble align="start" variant="secondary">
                      <BubbleContent>Only the last bubble shows the tail.</BubbleContent>
                    </Bubble>
                  </BubbleGroup>
                </MessageContent>
              </Message>

              <Message align="end">
                <MessageContent>
                  <BubbleGroup>
                    <Bubble align="end" variant="default">
                      <BubbleContent>Clean.</BubbleContent>
                    </Bubble>
                    <Bubble align="end" variant="default">
                      <BubbleContent>Ready to ship it.</BubbleContent>
                    </Bubble>
                  </BubbleGroup>
                  <MessageFooter>
                    <BubbleMeta>Read 10:42 PM</BubbleMeta>
                  </MessageFooter>
                </MessageContent>
              </Message>
            </div>
          )}

          {tab === 'With Bubble' && (
            <div className="flex flex-col gap-4">
              <Message align="end">
                <MessageContent>
                  <Bubble align="end" variant="default">
                    <BubbleContent>Default user prompt bubble</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>

              <Message align="start">
                <MessageContent>
                  <MessageHeader>Assistant · ghost prose</MessageHeader>
                  <Bubble align="start" variant="ghost">
                    <BubbleContent>
                      Ghost bubbles remove the frame so longer AI responses span the full row cleanly.
                    </BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>

              <Message align="start">
                <MessageContent>
                  <Bubble align="start" variant="tinted">
                    <BubbleContent>Tinted tip: press Tab to focus message actions.</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>

              <Message align="start">
                <MessageContent>
                  <AnimatePresence mode="wait" initial={false}>
                    {!retried ? (
                      <motion.div
                        key="failed"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.15, ease: EASE_OUT }}
                        className="space-y-1.5"
                      >
                        <Bubble align="start" variant="destructive">
                          <BubbleContent>Failed to connect to the build worker.</BubbleContent>
                        </Bubble>
                        <MessageFooter>
                          <MessageActions>
                            <MessageAction label="Retry request" onClick={() => setRetried(true)}>
                              <RotateCcw className="mr-1 h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                              <span>Retry</span>
                            </MessageAction>
                          </MessageActions>
                        </MessageFooter>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="recovered"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.15, ease: EASE_OUT }}
                        className="space-y-1.5"
                      >
                        <Bubble align="start" variant="secondary">
                          <BubbleContent>Reconnected and synced build worker.</BubbleContent>
                        </Bubble>
                        <MessageFooter>
                          <MessageActions>
                            <MessageAction label="Reset error demo" onClick={() => setRetried(false)}>
                              <RotateCcw className="mr-1 h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                              <span>Reset</span>
                            </MessageAction>
                          </MessageActions>
                        </MessageFooter>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </MessageContent>
              </Message>
            </div>
          )}

          {tab === 'Actions & Copy' && (
            <div className="flex flex-col gap-5">
              <Message align="start">
                <MessageContent>
                  <MessageHeader>
                    <Avatar size="sm">
                      <AvatarImage src={NOTIONIST('Noah')} alt="Assistant" />
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                    <span className="text-foreground">Always-visible AI actions</span>
                  </MessageHeader>

                  {editing ? (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.15, ease: EASE_OUT }}
                      className="w-full max-w-[88%] rounded-2xl bg-neutral-200/75 p-2.5 dark:bg-neutral-800/80"
                    >
                      <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            saveEdit();
                          } else if (e.key === 'Escape') {
                            setEditing(false);
                          }
                        }}
                        aria-label="Edit assistant message"
                        autoFocus
                        rows={2}
                        className="w-full resize-none bg-transparent px-1 py-0.5 text-xs leading-relaxed text-foreground focus-visible:outline-none"
                      />
                      <div className="mt-1.5 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(false)}
                          className="min-h-7 cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-black/[0.06] hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.08]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="min-h-7 cursor-pointer rounded-full bg-foreground px-2.5 py-0.5 text-[11px] text-background transition-transform duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          Save
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <Bubble align="start" variant="secondary">
                      <BubbleContent>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={`${regenCount}-${editedReply ?? 'base'}`}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: -3, transition: { duration: 0.1, ease: EASE_OUT } }
                            }
                            transition={{ duration: 0.15, ease: EASE_OUT }}
                            className="block"
                          >
                            {reply}
                          </motion.span>
                        </AnimatePresence>
                      </BubbleContent>
                    </Bubble>
                  )}

                  <MessageFooter>
                    <MessageActions>
                      <MessageCopyButton value={reply} className="opacity-100" />
                      <MessageAction
                        label="Regenerate response"
                        onClick={handleRegenerate}
                      >
                        <motion.span
                          key={regenCount}
                          initial={prefersReducedMotion ? false : { rotate: -180 }}
                          animate={{ rotate: 0 }}
                          transition={{ duration: 0.24, ease: EASE_OUT }}
                          className="inline-flex items-center"
                        >
                          <RotateCcw className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                        </motion.span>
                      </MessageAction>
                      <MessageAction
                        label="Thumbs up"
                        active={feedback === 'up'}
                        onClick={() => setFeedback((f) => (f === 'up' ? null : 'up'))}
                      >
                        <motion.span
                          key={feedback === 'up' ? 'up-on' : 'up-off'}
                          initial={prefersReducedMotion ? false : { scale: 0.78, y: 2 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center"
                        >
                          <ThumbsUp
                            className="h-3 w-3 stroke-[1.75]"
                            fill={feedback === 'up' ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </motion.span>
                      </MessageAction>
                      <MessageAction
                        label="Thumbs down"
                        active={feedback === 'down'}
                        onClick={() => setFeedback((f) => (f === 'down' ? null : 'down'))}
                      >
                        <motion.span
                          key={feedback === 'down' ? 'down-on' : 'down-off'}
                          initial={prefersReducedMotion ? false : { scale: 0.78, y: -2 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="inline-flex items-center"
                        >
                          <ThumbsDown
                            className="h-3 w-3 stroke-[1.75]"
                            fill={feedback === 'down' ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </motion.span>
                      </MessageAction>
                      <MessageAction
                        label="Edit message"
                        active={editing}
                        onClick={() => (editing ? setEditing(false) : startEdit())}
                      >
                        <Pencil className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                      </MessageAction>
                    </MessageActions>
                    {editedReply && (
                      <span className="text-[10px] text-muted-foreground">(edited)</span>
                    )}
                  </MessageFooter>
                </MessageContent>
              </Message>

              <div className="border-t border-border/50 pt-4">
                <Message align="end">
                  <MessageContent>
                    {editingPrompt ? (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.15, ease: EASE_OUT }}
                        className="w-full max-w-[85%] rounded-2xl bg-blue-600/12 p-2.5 dark:bg-blue-500/18"
                      >
                        <textarea
                          value={promptDraft}
                          onChange={(e) => setPromptDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              savePromptEdit();
                            } else if (e.key === 'Escape') {
                              setEditingPrompt(false);
                            }
                          }}
                          aria-label="Edit prompt"
                          autoFocus
                          rows={2}
                          className="w-full resize-none bg-transparent px-1 py-0.5 text-xs leading-relaxed text-foreground focus-visible:outline-none"
                        />
                        <div className="mt-1.5 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingPrompt(false)}
                            className="min-h-7 cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] text-muted-foreground transition-colors duration-150 hover:bg-black/[0.06] hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.08]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={savePromptEdit}
                            className="min-h-7 cursor-pointer rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] text-white transition-transform duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Save
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <Bubble align="end" variant="default">
                        <BubbleContent>
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={promptText}
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 2 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                              transition={{ duration: 0.14, ease: EASE_OUT }}
                              className="block"
                            >
                              {promptText}
                            </motion.span>
                          </AnimatePresence>
                        </BubbleContent>
                      </Bubble>
                    )}
                    <MessageFooter>
                      <MessageActions>
                        <MessageCopyButton value={promptText} />
                        <MessageAction
                          label="Edit prompt"
                          active={editingPrompt}
                          onClick={() => (editingPrompt ? setEditingPrompt(false) : startPromptEdit())}
                          className="opacity-0 transition-[opacity,background-color,color,transform] duration-150 group-hover/msg:opacity-100 group-focus-within/msg:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
                        >
                          <Pencil className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
                        </MessageAction>
                      </MessageActions>
                    </MessageFooter>
                  </MessageContent>
                </Message>
              </div>
            </div>
          )}

          {tab === 'Receipts & Meta' && (
            <div className="flex flex-col gap-5">
              <Message align="end">
                <MessageContent>
                  <Bubble align="end" variant="default">
                    <BubbleContent>Did you push the latest tokens?</BubbleContent>
                  </Bubble>
                  <MessageFooter>
                    <BubbleMeta>Delivered · 10:40 PM</BubbleMeta>
                  </MessageFooter>
                </MessageContent>
              </Message>

              <Message align="start">
                <MessageContent>
                  <MessageHeader>
                    <Avatar size="sm">
                      <AvatarImage src={NOTIONIST('Sora')} alt="Sora" />
                      <AvatarFallback>SR</AvatarFallback>
                    </Avatar>
                    <span className="text-foreground">Sora</span>
                    <span>10:41 PM</span>
                  </MessageHeader>
                  <Bubble align="start" variant="secondary">
                    <BubbleContent>Yes, all merged and verified.</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>

              <div className="border-t border-border/50 pt-4">
                <Message align="start">
                  <MessageContent>
                    <MessageHeader>
                      <span className="text-foreground">Assistant</span>
                      <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px]">
                        Claude 3.7
                      </Badge>
                    </MessageHeader>
                    <Bubble align="start" variant="ghost">
                      <BubbleContent>All 42 checks passed with 0 warnings.</BubbleContent>
                    </Bubble>
                    <MessageFooter>1.2s · 240 tokens</MessageFooter>
                  </MessageContent>
                </Message>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
