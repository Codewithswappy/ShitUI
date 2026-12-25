'use client';

import { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from '@/components/ui/ai-elements/message-scroller';

interface ScrollerTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const INITIAL_TURNS: ScrollerTurn[] = [
  { id: '1', role: 'user', text: 'Why did the image build take 4 minutes?' },
  { id: '2', role: 'assistant', text: 'The cache key included the full git commit hash.' },
  { id: '3', role: 'user', text: 'Can we scope it to public/images/** instead?' },
  { id: '4', role: 'assistant', text: 'Updated! Rebuild time dropped from 3m 52s to 18s.' },
  { id: '5', role: 'user', text: 'Nice — are CDN cache headers set?' },
  { id: '6', role: 'assistant', text: 'Verified max-age=31536000, immutable on all assets.' },
];

const EXTRA_REPLIES: ScrollerTurn[] = [
  { id: 'e1', role: 'user', text: 'Check staging p95 latency too.' },
  { id: 'e2', role: 'assistant', text: 'Staging p95 is steady at 42ms with 99.4% cache hit rate.' },
  { id: 'e3', role: 'user', text: 'Ship it to production.' },
  { id: 'e4', role: 'assistant', text: 'Deployed to production — all edge nodes healthy.' },
];

export function MessageScrollerDemo() {
  const [turns, setTurns] = useState<ScrollerTurn[]>(INITIAL_TURNS);
  const [extraIdx, setExtraIdx] = useState(0);

  const appendMessage = () => {
    const next = EXTRA_REPLIES[extraIdx % EXTRA_REPLIES.length];
    setTurns((prev) => [...prev, { ...next, id: `${next.id}-${prev.length}` }]);
    setExtraIdx((i) => i + 1);
  };

  const reset = () => {
    setTurns(INITIAL_TURNS);
    setExtraIdx(0);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-3 p-2">
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="w-full">
          <MessageScrollerViewport className="max-h-56 px-2.5 pt-2 pb-5">
            <MessageScrollerContent className="gap-2.5">
              {turns.map((turn, idx) => (
                <MessageScrollerItem
                  key={turn.id}
                  messageId={turn.id}
                  scrollAnchor={idx === turns.length - 1}
                >
                  {turn.role === 'user' ? (
                    <div className="flex justify-end">
                      <Bubble align="end" variant="default">
                        <BubbleContent>{turn.text}</BubbleContent>
                      </Bubble>
                    </div>
                  ) : (
                    <Bubble align="start" variant="secondary">
                      <BubbleContent>{turn.text}</BubbleContent>
                    </Bubble>
                  )}
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={appendMessage}
          className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/75 bg-background px-3 py-1 text-[11px] font-medium text-foreground transition-[background-color,transform] duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-muted/70 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="h-3 w-3 stroke-[1.75]" aria-hidden="true" />
          <span>Add message</span>
        </button>

        {turns.length > INITIAL_TURNS.length && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/75 bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-[background-color,color,transform] duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-muted/70 hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default MessageScrollerDemo;
