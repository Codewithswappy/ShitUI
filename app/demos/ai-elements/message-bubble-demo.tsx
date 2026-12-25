'use client';

import React from 'react';
import {
  BubbleGroup,
  Bubble,
  BubbleContent,
  BubbleReactions,
} from '@/components/ui/ai-elements/message-bubble';

export function MessageBubbleDemo() {
  const [liked, setLiked] = React.useState(false);

  return (
    <div className="flex w-full max-w-md flex-col gap-3.5 p-2">
      <div className="flex justify-end">
        <Bubble align="end" variant="default">
          <BubbleContent>Hey there! what&apos;s up?</BubbleContent>
        </Bubble>
      </div>

      <BubbleGroup>
        <Bubble align="start" variant="secondary">
          <BubbleContent>Hey! Want to see chat bubbles?</BubbleContent>
        </Bubble>
        <Bubble align="start" variant="secondary">
          <BubbleContent>
            I can group messages, switch sides, and keep the whole thread easy to scan.
          </BubbleContent>
          <BubbleReactions>
            <span className="px-1">👍</span>
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>

      <div className="flex justify-end pt-1">
        <Bubble align="end" variant="default">
          <BubbleContent>Sure. Hit me with your best demo.</BubbleContent>
        </Bubble>
      </div>

      <Bubble align="start" variant="secondary">
        <BubbleContent>
          Yes. You are reading a demo that is compact, grouped, and easy to scan.
        </BubbleContent>
        <BubbleReactions>
          <button
            type="button"
            onClick={() => setLiked((v) => !v)}
            aria-pressed={liked}
            aria-label="Toggle reactions"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] transition-transform duration-150 hover:scale-105 active:scale-95"
          >
            <span>👍</span>
            <span>🔥</span>
            <span>👀</span>
            <span className="tabular-nums text-muted-foreground">+{liked ? 3 : 2}</span>
          </button>
        </BubbleReactions>
      </Bubble>
    </div>
  );
}

export default MessageBubbleDemo;
