'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, LayoutGroup, useReducedMotion } from 'motion/react';
import { RotateCcw, ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';
import { Suggestions, Suggestion } from '@/components/ui/ai-elements/prompt-suggestions';
import { ReasoningStream, ReasoningTrigger, ReasoningContent } from '@/components/ui/ai-elements/reasoning-trace';
import { ToolCall } from '@/components/ui/ai-elements/tool-call-inspector';
import { Sources, SourcesTrigger, SourcesContent, Source } from '@/components/ui/ai-elements/source-links';
import { ThinkingOrb } from '@/components/ui/ai-elements/thinking-orb';
import { MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton } from '@/components/ui/ai-elements/message-scroller';
import { Message, MessageContent, MessageFooter, MessageActions, MessageAction, MessageCopyButton } from '@/components/ui/ai-elements/chat-message';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { SmartPromptInput } from '@/components/ui/ai-elements/smart-prompt-input';
import { ChatThread, ChatThreadHeader, ChatThreadEmpty } from '@/components/ui/ai-elements/chat-thread';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type TurnStage = 'thinking' | 'tool' | 'composing' | 'ready';

interface ThreadTurn {
  id: string;
  prompt: string;
  reasoning?: string;
  toolName?: string;
  toolInput?: Record<string, unknown>;
  toolOutput?: Record<string, unknown>;
  reply: string;
  stage: TurnStage;
  duration: number;
  sources?: { url: string; title: string }[];
}

const INITIAL_TURNS: ThreadTurn[] = [
  {
    id: 'copilot-1',
    prompt: 'Why did the checkout webhook retry 3 times?',
    reasoning:
      'Inspecting webhook delivery logs from 08:00–09:00 UTC and checking edge endpoint latency.',
    toolName: 'query_webhook_logs',
    toolInput: { service: 'checkout-api', window: '2h', status: 504 },
    toolOutput: { retries: 3, p95LatencyMs: 4280, resolved: true },
    reply:
      'A brief cold-start spike caused three 504 timeouts at 08:14 UTC; the fourth attempt succeeded in 180ms.',
    stage: 'ready',
    duration: 1.8,
    sources: [
      { url: 'https://stripe.com/docs/webhooks', title: 'Webhook Retry Policy' },
      { url: 'https://vercel.com/docs/functions', title: 'Edge Cold Starts' },
    ],
  },
];

const SUGGESTIONS = [
  'Show stack trace',
  'Check p95 latency',
  'Draft summary',
];

export function ChatThreadDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [turns, setTurns] = useState<ThreadTurn[]>([]);
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down' | null>>({});
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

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

    const newTurn: ThreadTurn = {
      id,
      prompt: trimmed,
      reasoning: 'Querying workspace metrics and recent deployment events.',
      toolName: 'fetch_metrics',
      toolInput: { scope: 'workspace', window: '30m' },
      toolOutput: { p95Ms: 142, errorRate: '0.0%' },
      reply,
      stage: 'thinking',
      duration: 0.7,
    };

    setTurns((prev) => [...prev, newTurn]);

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

  const resetThread = () => {
    clearTimers();
    setTurns([]);
    setFeedback({});
  };

  const toggleFeedback = (id: string, dir: 'up' | 'down') => {
    setFeedback((prev) => ({ ...prev, [id]: prev[id] === dir ? null : dir }));
  };

  return (
    <LayoutGroup>
      <div className="flex w-full items-center justify-center p-1">
        <ChatThread className="h-[490px] max-w-[360px] p-3.5 sm:p-4">
          <ChatThreadHeader
            title="Workspace Assistant"
            subtitle="Inspect logs and verify deployments."
            className="pb-2.5"
            action={
              <button
                type="button"
                onClick={resetThread}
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
                  <MessageScrollerViewport className="min-h-0 max-h-none flex-1 overflow-x-hidden overflow-y-auto px-2 pt-1.5 pb-2">
                    <MessageScrollerContent className="gap-3">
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
                                      </Bubble>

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

          <div className="shrink-0 space-y-1.5 pt-2">
            {turns.length <= 1 && !isStreaming && (
              <Suggestions>
                {SUGGESTIONS.map((item, idx) => (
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

export default ChatThreadDemo;
