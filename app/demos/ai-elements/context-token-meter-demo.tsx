'use client';

import { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import {
  Context,
  ContextTrigger,
  ContextContent,
  ContextContentHeader,
  ContextContentBody,
  ContextContentFooter,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextCacheUsage,
  ContextWindow,
} from '@/components/ui/ai-elements/context-token-meter';

export function ContextTokenMeterDemo() {
  const [simUsed, setSimUsed] = useState(48200);
  const max = 128000;

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Context
          maxTokens={max}
          usage={{
            inputTokens: Math.round(simUsed * 0.68),
            outputTokens: Math.round(simUsed * 0.32),
            reasoningTokens: Math.round(simUsed * 0.14),
            cachedInputTokens: Math.round(simUsed * 0.22),
          }}
        >
          <ContextTrigger />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentBody>
              <ContextInputUsage />
              <ContextOutputUsage />
              <ContextReasoningUsage />
              <ContextCacheUsage />
            </ContextContentBody>
            <ContextContentFooter />
          </ContextContent>
        </Context>

        <button
          type="button"
          onClick={() => setSimUsed((v) => Math.min(max, v + 24000))}
          className="border-border/75 bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground focus-visible:ring-ring inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] px-2.5 text-[11px] transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] sm:min-h-6"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>24K</span>
        </button>
        <button
          type="button"
          onClick={() => setSimUsed(48200)}
          aria-label="Reset usage"
          className="border-border/75 bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground focus-visible:ring-ring inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] px-2 text-[11px] transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] sm:min-h-6"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Context usedTokens={36000} maxTokens={128000}>
          <ContextTrigger variant="outline" />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentFooter />
          </ContextContent>
        </Context>

        <Context usedTokens={102000} maxTokens={128000}>
          <ContextTrigger variant="secondary" />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentFooter />
          </ContextContent>
        </Context>

        <Context usedTokens={120400} maxTokens={128000}>
          <ContextTrigger variant="ghost" />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentFooter />
          </ContextContent>
        </Context>

        <Context usedTokens={120400} maxTokens={128000}>
          <ContextTrigger variant="ring" />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentFooter />
          </ContextContent>
        </Context>
      </div>

      <ContextWindow
        usedTokens={simUsed}
        maxTokens={max}
        breakdown={[
          { label: 'System', tokens: 6400, colorClass: 'bg-blue-500 dark:bg-blue-400' },
          {
            label: 'Messages',
            tokens: Math.max(0, simUsed - 18400),
            colorClass: 'bg-teal-500 dark:bg-teal-400',
          },
          { label: 'Tools', tokens: 12000, colorClass: 'bg-amber-500 dark:bg-amber-400' },
        ]}
      />
    </div>
  );
}

export { ContextTokenMeterDemo as ContextWindowDemo };
export default ContextTokenMeterDemo;
