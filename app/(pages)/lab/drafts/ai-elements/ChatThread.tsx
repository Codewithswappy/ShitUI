'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, LayoutGroup, useReducedMotion } from 'motion/react';
import {
  MessageSquareDashed,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from 'lucide-react';
import { Suggestions, Suggestion } from './PromptSuggestions';
import {
  ReasoningStream,
  ReasoningTrigger,
  ReasoningContent,
} from './ReasoningTrace';
import { ToolCall } from './ToolCallInspector';
import {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockContent,
} from './CodeBlock';
import {
  Sources,
  SourcesTrigger,
  SourcesContent,
  Source,
} from './SourceLinks';
import { ThinkingOrb } from './ThinkingOrb';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { Badge } from './StatusBadge';
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from './MessageScroller';
import {
  Message,
  MessageContent,
  MessageHeader,
  MessageFooter,
  MessageActions,
  MessageAction,
  MessageCopyButton,
} from './ChatMessage';
import { Bubble, BubbleContent, BubbleReactions } from './MessageBubble';
import { SmartPromptInput } from './SmartPromptInput';
import { cn } from '@/lib/utils';

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
  Message,
  MessageContent,
  MessageHeader,
  MessageFooter,
  MessageActions,
  MessageAction,
  MessageCopyButton,
  Bubble,
  BubbleContent,
};

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

/**
 * Reusable outer shell for a framed chat thread (header + scroller + composer).
 */
export function ChatThread({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex h-[540px] max-h-[82dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-[0.5px] border-border/80 bg-background p-4 shadow-none sm:p-5',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ChatThreadHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn('flex shrink-0 items-start justify-between gap-3 pb-2.5', className)}
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function ChatThreadEmpty({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="flex flex-1 flex-col items-center justify-center px-4 text-center"
    >
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground">
        {icon ?? <MessageSquareDashed className="h-4.5 w-4.5 stroke-[1.6]" aria-hidden="true" />}
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
    </motion.div>
  );
}

type TurnStage = 'thinking' | 'tool' | 'composing' | 'ready';

interface ThreadTurn {
  id: string;
  prompt: string;
  senderName?: string;
  senderAvatar?: string;
  senderBadge?: string;
  reasoning?: string;
  toolName?: string;
  toolInput?: Record<string, unknown>;
  toolOutput?: Record<string, unknown>;
  reply: string;
  codeSnippet?: { title: string; code: string };
  reaction?: string;
  stage: TurnStage;
  duration: number;
  sources?: { url: string; title: string }[];
}

const COPILOT_TURNS: ThreadTurn[] = [
  {
    id: 'copilot-1',
    prompt: 'Why did the checkout webhook retry three times this morning?',
    reasoning:
      'Inspecting webhook delivery logs from 08:00–09:00 UTC and checking edge endpoint latency.',
    toolName: 'query_webhook_logs',
    toolInput: { service: 'checkout-api', window: '2h', status: 504 },
    toolOutput: { retries: 3, p95LatencyMs: 4280, resolved: true },
    reply:
      'A brief cold-start spike in checkout-api caused three 504 timeouts at 08:14 UTC. The fourth delivery succeeded in 180ms.',
    stage: 'ready',
    duration: 1.8,
    sources: [
      { url: 'https://stripe.com/docs/webhooks', title: 'Webhook Retry Policy' },
      { url: 'https://vercel.com/docs/functions', title: 'Edge Cold Starts' },
    ],
  },
];

const CODE_TURNS: ThreadTurn[] = [
  {
    id: 'code-1',
    prompt: 'Add a rate-limit header to our API middleware.',
    reasoning:
      'Reading middleware.ts to see where response headers are attached before returning NextResponse.next().',
    toolName: 'read_file',
    toolInput: { path: 'src/middleware.ts', lines: '1-32' },
    toolOutput: { exported: 'middleware', runtime: 'edge' },
    reply:
      'Updated the response pipeline to attach X-RateLimit-Remaining on every matched API request.',
    codeSnippet: {
      title: 'src/middleware.ts',
      code: `const res = NextResponse.next()\nres.headers.set('X-RateLimit-Remaining', String(remaining))\nreturn res`,
    },
    stage: 'ready',
    duration: 1.4,
  },
];

const SUPPORT_TURNS: ThreadTurn[] = [
  {
    id: 'support-1',
    prompt: 'Can we transfer our annual seats to the EU workspace?',
    senderName: 'Maya Lin',
    senderAvatar: NOTIONIST('Maya'),
    senderBadge: 'Support',
    reply:
      'Yes — I moved all 12 seats to your Frankfurt workspace without resetting your billing cycle.',
    reaction: '🙌',
    stage: 'ready',
    duration: 0.8,
  },
];

const COPILOT_SUGGESTIONS = [
  'Show timeout stack trace',
  'Check current p95 latency',
  'Draft incident summary',
];

const USE_CASES = ['AI Copilot', 'Empty State', 'Code & Tools', 'Team Support'] as const;
type UseCase = (typeof USE_CASES)[number];

export default function ChatThreadDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [useCase, setUseCase] = useState<UseCase>('AI Copilot');
  const [turns, setTurns] = useState<ThreadTurn[]>(COPILOT_TURNS);
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down' | null>>({});
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const switchUseCase = (next: UseCase) => {
    clearTimers();
    setUseCase(next);
    setFeedback({});
    if (next === 'AI Copilot') setTurns(COPILOT_TURNS);
    else if (next === 'Empty State') setTurns([]);
    else if (next === 'Code & Tools') setTurns(CODE_TURNS);
    else setTurns(SUPPORT_TURNS);
  };

  const isStreaming = turns.some((t) => t.stage !== 'ready');

  const sendTurn = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    clearTimers();

    const id = String(Date.now());
    const reply =
      trimmed === 'Show timeout stack trace'
        ? 'The 504 originated at edge-iad1 during TLS handshake before checkout-api finished warming.'
        : trimmed === 'Check current p95 latency'
          ? 'Current p95 latency across checkout-api is 142ms with 0 errors over the last 30 minutes.'
          : trimmed === 'Draft incident summary'
            ? 'Summary: 3 webhook retries at 08:14 UTC due to cold start; auto-recovered with zero lost events.'
            : `Checked "${trimmed}" across the active workspace telemetry.`;

    const isTeam = useCase === 'Team Support';
    const newTurn: ThreadTurn = {
      id,
      prompt: trimmed,
      senderName: isTeam ? 'Maya Lin' : undefined,
      senderAvatar: isTeam ? NOTIONIST('Maya') : undefined,
      senderBadge: isTeam ? 'Support' : undefined,
      reasoning: isTeam ? undefined : 'Querying workspace metrics and recent deployment events.',
      toolName: isTeam ? undefined : 'fetch_metrics',
      toolInput: isTeam ? undefined : { scope: 'workspace', window: '30m' },
      toolOutput: isTeam ? undefined : { p95Ms: 142, errorRate: '0.0%' },
      reply,
      stage: isTeam ? 'composing' : 'thinking',
      duration: 0.7,
    };

    setTurns((prev) => [...prev, newTurn]);

    if (isTeam) {
      const t = setTimeout(() => {
        setTurns((prev) =>
          prev.map((item) => (item.id === id ? { ...item, stage: 'ready' } : item))
        );
      }, 750);
      timersRef.current = [t];
      return;
    }

    const t1 = setTimeout(() => {
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, stage: 'tool' } : t)));
    }, 550);
    const t2 = setTimeout(() => {
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, stage: 'composing' } : t)));
    }, 1150);
    const t3 = setTimeout(() => {
      setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, stage: 'ready' } : t)));
    }, 1650);

    timersRef.current = [t1, t2, t3];
  };

  const stopStreaming = () => {
    clearTimers();
    setTurns((prev) =>
      prev.map((t) =>
        t.stage === 'ready' ? t : { ...t, reply: 'Stopped before completion.', stage: 'ready' }
      )
    );
  };

  const resetToEmpty = () => {
    clearTimers();
    setTurns([]);
    setFeedback({});
  };

  const toggleFeedback = (id: string, dir: 'up' | 'down') => {
    setFeedback((prev) => ({ ...prev, [id]: prev[id] === dir ? null : dir }));
  };

  const headerMeta: Record<UseCase, { title: string; subtitle: string }> = {
    'AI Copilot': {
      title: 'Workspace Assistant',
      subtitle: 'Inspect logs, run diagnostics, and verify deployments.',
    },
    'Empty State': {
      title: 'Workspace Assistant',
      subtitle: 'Inspect logs, run diagnostics, and verify deployments.',
    },
    'Code & Tools': {
      title: 'Code Assistant',
      subtitle: 'Read repository files, run checks, and propose diffs.',
    },
    'Team Support': {
      title: 'Customer Support',
      subtitle: 'Direct workspace handoff with Maya Lin.',
    },
  };

  return (
    <LayoutGroup>
      <div className="flex w-full flex-col items-center justify-center gap-3 p-4">
        {/* Lab Use-Case Switcher */}
        <div
          role="tablist"
          aria-label="Chat thread use cases"
          onKeyDown={(e) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
            e.preventDefault();
            const idx = USE_CASES.indexOf(useCase);
            let nextIdx = idx;
            if (e.key === 'ArrowRight') nextIdx = (idx + 1) % USE_CASES.length;
            else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + USE_CASES.length) % USE_CASES.length;
            else if (e.key === 'Home') nextIdx = 0;
            else if (e.key === 'End') nextIdx = USE_CASES.length - 1;
            switchUseCase(USE_CASES[nextIdx]);
            const nextBtn = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIdx];
            nextBtn?.focus();
          }}
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border-[0.5px] border-border/75 bg-muted/45 p-1"
        >
          {USE_CASES.map((tab) => {
            const active = useCase === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => switchUseCase(tab)}
                className={cn(
                  'min-h-7 [@media(pointer:coarse)]:min-h-8 cursor-pointer rounded-full px-3 py-1 text-[11px] transition-[background-color,color,transform] duration-150 [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-background font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-none'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <ChatThread>
          <ChatThreadHeader
            title={headerMeta[useCase].title}
            subtitle={headerMeta[useCase].subtitle}
            action={
              <button
                type="button"
                onClick={turns.length > 0 ? resetToEmpty : () => switchUseCase(useCase === 'Empty State' ? 'AI Copilot' : useCase)}
                aria-label={turns.length > 0 ? 'Clear thread' : 'Load sample thread'}
                title={turns.length > 0 ? 'New thread' : 'Load sample thread'}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-[0.5px] border-border/80 bg-background text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:bg-muted/70 hover:text-foreground active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            }
          />

          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            {turns.length === 0 ? (
              <ChatThreadEmpty
                title="Start a conversation"
                description="Ask about recent deployments, webhook retries, or code changes. Pick a prompt below to begin."
                icon={<Sparkles className="h-4.5 w-4.5 stroke-[1.6]" aria-hidden="true" />}
              />
            ) : (
              <MessageScrollerProvider autoScroll>
                <MessageScroller className="flex h-full min-h-0 w-full max-w-none flex-1 flex-col border-none bg-transparent p-0">
                  <MessageScrollerViewport className="min-h-0 max-h-none flex-1 overflow-x-hidden overflow-y-auto px-2.5 pt-2 pb-3">
                    <MessageScrollerContent className="gap-4">
                      {turns.map((turn) => {
                        const isThinking = turn.stage === 'thinking';
                        const isToolRunning = turn.stage === 'tool';
                        const showTool = Boolean(turn.toolName) && turn.stage !== 'thinking';
                        const isComposing = turn.stage === 'composing';
                        const isReady = turn.stage === 'ready';

                        return (
                          <React.Fragment key={turn.id}>
                            <MessageScrollerItem messageId={`${turn.id}-u`} scrollAnchor>
                              <Message align="end">
                                <MessageContent>
                                  <Bubble align="end" variant="default">
                                    <BubbleContent>{turn.prompt}</BubbleContent>
                                  </Bubble>
                                </MessageContent>
                              </Message>
                            </MessageScrollerItem>

                            <MessageScrollerItem messageId={`${turn.id}-a`}>
                              <Message align="start">
                                <MessageContent className="w-full gap-2">
                                  {turn.senderName && (
                                    <MessageHeader>
                                      <Avatar size="sm">
                                        <AvatarImage src={turn.senderAvatar} alt={turn.senderName} />
                                        <AvatarFallback>
                                          {turn.senderName.slice(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                      </Avatar>
                                      <span className="text-foreground">{turn.senderName}</span>
                                      {turn.senderBadge && (
                                        <Badge variant="secondary" className="h-4.5 px-1.5 text-[10px]">
                                          {turn.senderBadge}
                                        </Badge>
                                      )}
                                    </MessageHeader>
                                  )}

                                  {(turn.reasoning || showTool) && (
                                    <div className="w-full space-y-1">
                                      {turn.reasoning && (
                                        <ReasoningStream
                                          isStreaming={isThinking}
                                          duration={!isThinking ? turn.duration : undefined}
                                          defaultOpen={false}
                                        >
                                          <ReasoningTrigger />
                                          <ReasoningContent>{turn.reasoning}</ReasoningContent>
                                        </ReasoningStream>
                                      )}

                                      {showTool && turn.toolName && (
                                        <ToolCall
                                          name={turn.toolName}
                                          title={
                                            isToolRunning
                                              ? `Running ${turn.toolName}`
                                              : `Ran ${turn.toolName}`
                                          }
                                          partState={
                                            isToolRunning ? 'input-available' : 'output-available'
                                          }
                                          isStreaming={isToolRunning}
                                          durationMs={!isToolRunning ? 140 : undefined}
                                          input={turn.toolInput}
                                          output={!isToolRunning ? turn.toolOutput : undefined}
                                        />
                                      )}
                                    </div>
                                  )}

                                  {isComposing && (
                                    <span
                                      aria-live="polite"
                                      className="inline-flex items-center gap-2 pt-0.5 text-xs text-muted-foreground"
                                    >
                                      <ThinkingOrb state="composing" size={18} />
                                      <span>Composing…</span>
                                    </span>
                                  )}

                                  {isReady && (
                                    <motion.div
                                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ duration: 0.18, ease: EASE_OUT }}
                                      className="w-full space-y-2"
                                    >
                                      <Bubble align="start" variant="secondary">
                                        <BubbleContent>{turn.reply}</BubbleContent>
                                        {turn.reaction && (
                                          <BubbleReactions role="img" aria-label={`Reaction: ${turn.reaction}`}>
                                            <span>{turn.reaction}</span>
                                          </BubbleReactions>
                                        )}
                                      </Bubble>

                                      {turn.codeSnippet && (
                                        <CodeBlock size="sm" className="w-full rounded-xl">
                                          <CodeBlockHeader>
                                            <CodeBlockTitle>{turn.codeSnippet.title}</CodeBlockTitle>
                                            <CodeBlockActions>
                                              <CodeBlockCopyButton value={turn.codeSnippet.code} />
                                            </CodeBlockActions>
                                          </CodeBlockHeader>
                                          <CodeBlockContent>{turn.codeSnippet.code}</CodeBlockContent>
                                        </CodeBlock>
                                      )}

                                      {turn.sources && turn.sources.length > 0 && (
                                        <Sources defaultOpen={false}>
                                          <SourcesTrigger
                                            count={turn.sources.length}
                                            previewUrls={turn.sources.map((s) => s.url)}
                                          />
                                          <SourcesContent>
                                            {turn.sources.map((src, idx) => (
                                              <Source
                                                key={src.url}
                                                href={src.url}
                                                title={src.title}
                                                index={idx}
                                              />
                                            ))}
                                          </SourcesContent>
                                        </Sources>
                                      )}

                                      <MessageFooter>
                                        <MessageActions>
                                          <MessageCopyButton value={turn.reply} className="opacity-100" />
                                          <MessageAction
                                            label="Helpful"
                                            active={feedback[turn.id] === 'up'}
                                            onClick={() => toggleFeedback(turn.id, 'up')}
                                          >
                                            <ThumbsUp
                                              className="h-3 w-3 stroke-[1.75]"
                                              fill={feedback[turn.id] === 'up' ? 'currentColor' : 'none'}
                                              aria-hidden="true"
                                            />
                                          </MessageAction>
                                          <MessageAction
                                            label="Not helpful"
                                            active={feedback[turn.id] === 'down'}
                                            onClick={() => toggleFeedback(turn.id, 'down')}
                                          >
                                            <ThumbsDown
                                              className="h-3 w-3 stroke-[1.75]"
                                              fill={feedback[turn.id] === 'down' ? 'currentColor' : 'none'}
                                              aria-hidden="true"
                                            />
                                          </MessageAction>
                                        </MessageActions>
                                      </MessageFooter>
                                    </motion.div>
                                  )}
                                </MessageContent>
                              </Message>
                            </MessageScrollerItem>
                          </React.Fragment>
                        );
                      })}
                    </MessageScrollerContent>
                  </MessageScrollerViewport>
                  <MessageScrollerButton />
                </MessageScroller>
              </MessageScrollerProvider>
            )}
          </div>

          <div className="shrink-0 space-y-2 pt-3">
            {(turns.length === 0 || (useCase === 'AI Copilot' && turns.length <= 1)) && !isStreaming && (
              <Suggestions>
                {COPILOT_SUGGESTIONS.map((item, idx) => (
                  <Suggestion
                    key={item}
                    suggestion={item}
                    index={idx}
                    onClick={sendTurn}
                  />
                ))}
              </Suggestions>
            )}
            <SmartPromptInput
              compact
              streaming={isStreaming}
              onStop={stopStreaming}
              placeholder="Ask a follow-up… (/ for commands, @ for context)"
              onSubmit={sendTurn}
              className="w-full max-w-none"
            />
          </div>
        </ChatThread>
      </div>
    </LayoutGroup>
  );
}
