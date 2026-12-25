'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { Suggestions, Suggestion } from '@/components/ui/ai-elements/prompt-suggestions';
import { SmartPromptInput } from '@/components/ui/ai-elements/smart-prompt-input';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const SUGGESTION_REPLIES: Record<string, string> = {
  'Summarize this pull request':
    'PR #142 moves JWT verification to Edge middleware, adds refresh-token rotation, and cuts auth p95 latency by 34%.',
  'Write unit tests for auth':
    'Added 6 Vitest cases covering expired tokens, refresh rotation, and invalid signature rejection in auth.test.ts.',
  'Explain the rate limiter':
    'Requests are tracked per session in a sliding 60s window with Redis INCR + EXPIRE, returning 429 above 60 req/min.',
  'Draft release notes for v2.4':
    'v2.4 introduces regional edge caching, faster token rotation, and improved streaming error recovery.',
  'Audit SQL query indexes':
    'Added a composite index on (workspace_id, created_at DESC), reducing p95 list query time from 180ms to 14ms.',
};

const SUGGESTIONS = Object.keys(SUGGESTION_REPLIES);

export function PromptSuggestionsDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [exchange, setExchange] = useState<{ prompt: string; reply: string } | null>(null);

  const handlePrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply =
      SUGGESTION_REPLIES[trimmed] ??
      `Processed "${trimmed}" against the active workspace context.`;
    setExchange({ prompt: trimmed, reply });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3 p-2">
      <AnimatePresence mode="wait" initial={false}>
        {exchange && (
          <motion.div
            key={exchange.prompt}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="flex flex-col gap-2.5"
            aria-live="polite"
          >
            <div className="flex justify-end">
              <Bubble align="end" variant="default">
                <BubbleContent>{exchange.prompt}</BubbleContent>
              </Bubble>
            </div>
            <Bubble align="start" variant="secondary">
              <BubbleContent>{exchange.reply}</BubbleContent>
            </Bubble>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col">
        <Suggestions>
          {SUGGESTIONS.map((item, idx) => (
            <Suggestion
              key={item}
              suggestion={item}
              index={idx}
              onClick={handlePrompt}
            />
          ))}
        </Suggestions>

        <SmartPromptInput
          compact
          showTriggers={false}
          placeholder="Ask anything or pick a suggestion above..."
          onSubmit={handlePrompt}
          className="w-full max-w-none"
        />
      </div>
    </div>
  );
}

export { PromptSuggestionsDemo as SuggestionDemo };
export default PromptSuggestionsDemo;
