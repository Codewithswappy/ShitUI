'use client';

import React from 'react';
import { ChristmasLogo } from '@/components/new-design-components/ChristmasLogo';
import { ChristmasGiftDropButton } from '@/components/new-design-components/HeroCard';
import { ActionConfirmationDemo } from '@/components/demos/ai-elements/action-confirmation-demo';
import { ActivityTraceDemo } from '@/components/demos/ai-elements/activity-trace-demo';
import { ChainOfThoughtDemo } from '@/components/demos/ai-elements/chain-of-thought-demo';
import { ChatMessageDemo } from '@/components/demos/ai-elements/chat-message-demo';
import { ChatThreadDemo } from '@/components/demos/ai-elements/chat-thread-demo';
import { CodeBlockDemo } from '@/components/demos/ai-elements/code-block-demo';
import { CommandTerminalDemo } from '@/components/demos/ai-elements/command-terminal-demo';
import { ContextTokenMeterDemo } from '@/components/demos/ai-elements/context-token-meter-demo';
import { ConversationCheckpointDemo } from '@/components/demos/ai-elements/conversation-checkpoint-demo';
import { ErrorStackTraceDemo } from '@/components/demos/ai-elements/error-stack-trace-demo';
import { ExecutionPlanDemo } from '@/components/demos/ai-elements/execution-plan-demo';
import { FileDiffTreeDemo } from '@/components/demos/ai-elements/file-diff-tree-demo';
import { InlineCitationDemo } from '@/components/demos/ai-elements/inline-citation-demo';
import { LiveTaskRowDemo } from '@/components/demos/ai-elements/live-task-row-demo';
import { MessageBubbleDemo } from '@/components/demos/ai-elements/message-bubble-demo';
import { MessageScrollerDemo } from '@/components/demos/ai-elements/message-scroller-demo';
import { ModelEffortSelectorDemo } from '@/components/demos/ai-elements/model-effort-selector-demo';
import { PromptSuggestionsDemo } from '@/components/demos/ai-elements/prompt-suggestions-demo';
import { ReasoningTraceDemo } from '@/components/demos/ai-elements/reasoning-trace-demo';
import { SmartPromptInputDemo } from '@/components/demos/ai-elements/smart-prompt-input-demo';
import { SourceLinksDemo } from '@/components/demos/ai-elements/source-links-demo';
import { SubagentRunDemo } from '@/components/demos/ai-elements/subagent-run-demo';
import { TaskQueueDemo } from '@/components/demos/ai-elements/task-queue-demo';
import { TestSuiteResultsDemo } from '@/components/demos/ai-elements/test-suite-results-demo';
import { ThinkingOrbDemo } from '@/components/demos/ai-elements/thinking-orb-demo';
import { ToolCallInspectorDemo } from '@/components/demos/ai-elements/tool-call-inspector-demo';

interface DemoItem {
  id: string;
  title: string;
  Component: React.ComponentType;
}

const ROW_ONE_DEMOS: DemoItem[] = [
  { id: 'action-confirmation', title: 'Action Confirmation', Component: ActionConfirmationDemo },
  { id: 'activity-trace', title: 'Activity Trace', Component: ActivityTraceDemo },
  { id: 'chain-of-thought', title: 'Chain Of Thought', Component: ChainOfThoughtDemo },
  { id: 'chat-message', title: 'Chat Message', Component: ChatMessageDemo },
  { id: 'chat-thread', title: 'Chat Thread', Component: ChatThreadDemo },
  { id: 'code-block', title: 'Code Block', Component: CodeBlockDemo },
  { id: 'command-terminal', title: 'Command Terminal', Component: CommandTerminalDemo },
  { id: 'context-token-meter', title: 'Context Token Meter', Component: ContextTokenMeterDemo },
  { id: 'conversation-checkpoint', title: 'Conversation Checkpoint', Component: ConversationCheckpointDemo },
];

const ROW_TWO_DEMOS: DemoItem[] = [
  { id: 'error-stack-trace', title: 'Error Stack Trace', Component: ErrorStackTraceDemo },
  { id: 'execution-plan', title: 'Execution Plan', Component: ExecutionPlanDemo },
  { id: 'file-diff-tree', title: 'File Diff Tree', Component: FileDiffTreeDemo },
  { id: 'inline-citation', title: 'Inline Citation', Component: InlineCitationDemo },
  { id: 'live-task-row', title: 'Live Task Row', Component: LiveTaskRowDemo },
  { id: 'message-bubble', title: 'Message Bubble', Component: MessageBubbleDemo },
  { id: 'message-scroller', title: 'Message Scroller', Component: MessageScrollerDemo },
  { id: 'model-effort-selector', title: 'Model Effort Selector', Component: ModelEffortSelectorDemo },
  { id: 'prompt-suggestions', title: 'Prompt Suggestions', Component: PromptSuggestionsDemo },
];

const ROW_THREE_DEMOS: DemoItem[] = [
  { id: 'reasoning-trace', title: 'Reasoning Trace', Component: ReasoningTraceDemo },
  { id: 'smart-prompt-input', title: 'Smart Prompt Input', Component: SmartPromptInputDemo },
  { id: 'source-links', title: 'Source Links', Component: SourceLinksDemo },
  { id: 'subagent-run', title: 'Subagent Run', Component: SubagentRunDemo },
  { id: 'task-queue', title: 'Task Queue', Component: TaskQueueDemo },
  { id: 'test-suite-results', title: 'Test Suite Results', Component: TestSuiteResultsDemo },
  { id: 'thinking-orb', title: 'Thinking Orb', Component: ThinkingOrbDemo },
  { id: 'tool-call-inspector', title: 'Tool Call Inspector', Component: ToolCallInspectorDemo },
];

function MarqueeColumn({
  items,
  direction,
  durationSeconds,
}: {
  items: DemoItem[];
  direction: 'ttb' | 'btt';
  durationSeconds: number;
}) {
  return (
    <div className="group/col relative flex h-full min-w-0 flex-1 flex-col items-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_4%,black_96%,transparent)]">
      <div
        style={{
          animation: `${direction === 'ttb' ? 'specialdrop-ttb' : 'specialdrop-btt'} ${durationSeconds}s linear infinite`,
        }}
        className="flex h-max w-full shrink-0 flex-col items-center will-change-transform group-hover/col:[animation-play-state:paused] motion-reduce:[animation:none]"
      >
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1}
            className="flex w-full shrink-0 flex-col items-center gap-8 pb-8"
          >
            {items.map(({ id, Component }) => (
              <div
                key={`${copyIndex}-${id}`}
                className="flex w-full shrink-0 items-center justify-center px-2"
              >
                <div className="flex w-full max-w-[460px] origin-center scale-[0.86] items-center justify-center">
                  <Component />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpecialDrop() {
  return (
    <section
      aria-label="Christmas Special 26 AI Elements Drop"
      className="relative flex h-dvh w-full flex-row items-stretch justify-between gap-3 overflow-hidden bg-background px-3 sm:px-6"
    >
      <style>{`
        @keyframes specialdrop-btt {
          0% { transform: translate3d(0, 0%, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes specialdrop-ttb {
          0% { transform: translate3d(0, -50%, 0); }
          100% { transform: translate3d(0, 0%, 0); }
        }
      `}</style>

      {/* Column 1: Top to Bottom */}
      <MarqueeColumn items={ROW_ONE_DEMOS} direction="ttb" durationSeconds={70} />

      {/* Column 2 (Center): Bottom to Top */}
      <MarqueeColumn items={ROW_TWO_DEMOS} direction="btt" durationSeconds={74} />

      {/* Column 3 (Last): Top to Bottom */}
      <MarqueeColumn items={ROW_THREE_DEMOS} direction="ttb" durationSeconds={66} />

      {/* Solid-to-Soft White + Subtle Light Blue Corner Fade Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 dark:hidden"
        style={{
          background: [
            'radial-gradient(ellipse 42% 40% at 0% 0%, #ffffff 0%, #ffffff 24%, rgba(240,249,255,0.78) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 100% 0%, #ffffff 0%, #ffffff 24%, rgba(240,249,255,0.78) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 0% 100%, #ffffff 0%, #ffffff 24%, rgba(240,249,255,0.78) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 100% 100%, #ffffff 0%, #ffffff 24%, rgba(240,249,255,0.78) 52%, transparent 82%)',
          ].join(', '),
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 hidden dark:block"
        style={{
          background: [
            'radial-gradient(ellipse 42% 40% at 0% 0%, #0a0a0a 0%, #0a0a0a 24%, rgba(15,23,42,0.55) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 100% 0%, #0a0a0a 0%, #0a0a0a 24%, rgba(15,23,42,0.55) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 0% 100%, #0a0a0a 0%, #0a0a0a 24%, rgba(15,23,42,0.55) 52%, transparent 82%)',
            'radial-gradient(ellipse 42% 40% at 100% 100%, #0a0a0a 0%, #0a0a0a 24%, rgba(15,23,42,0.55) 52%, transparent 82%)',
          ].join(', '),
        }}
      />

      {/* Perfect Center Christmas ShitUI Logo + Gift Box + Copy with Soft White Faded Mesh */}
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4">
        <div className="pointer-events-auto relative flex flex-col items-center justify-center text-center">
          {/* Soft White Faded Mesh Behind Logo & Text (no circular border) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-16 -inset-y-10 bg-white/95 blur-3xl dark:bg-[#0a0a0a]/95"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-3 bg-white blur-2xl dark:bg-[#0a0a0a]"
          />

          <div className="relative z-10 flex items-center justify-center">
            <ChristmasLogo size={62} />
            <ChristmasGiftDropButton size={54} className="-ml-4 mt-8 shrink-0" />
          </div>

          <div className="relative z-10 mt-3 flex flex-col items-center gap-1">
            <p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] text-rose-600 dark:text-rose-400">
              Christmas Special
            </p>
            <h1 className="text-balance text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground sm:text-2xl">
              26 AI Elements Drop
            </h1>
            <p className="max-w-[270px] text-pretty text-xs leading-[1.5] text-foreground sm:text-[13px]">
              Chat threads, reasoning traces, streaming terminals, and many more.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpecialDrop;
