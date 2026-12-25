'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { restoreMessagesAtCheckpoint, Checkpoint } from '@/components/ui/ai-elements/conversation-checkpoint';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface DemoMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  checkpoint?: { label: string; timestamp: string };
}

const FULL_THREAD: DemoMessage[] = [
  {
    id: 'm0',
    role: 'user',
    text: 'Create the initial pricing card layout.',
  },
  {
    id: 'm1',
    role: 'assistant',
    text: 'Created PricingCard with 3 tiers and a monthly/annual toggle.',
    checkpoint: { label: 'Pricing card ready', timestamp: '10:42 AM' },
  },
  {
    id: 'm2',
    role: 'user',
    text: 'Add a 3D tilt effect and neon border.',
  },
  {
    id: 'm3',
    role: 'assistant',
    text: 'Added 3D hover tilt and glowing border around the card.',
  },
];

export function ConversationCheckpointDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(1);
  const [messages, setMessages] = useState<DemoMessage[]>(FULL_THREAD.slice(0, 1));
  const [restored, setRestored] = useState(false);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (restored || visibleCount >= FULL_THREAD.length) return;
    const delay = visibleCount === 2 ? 750 : 650;
    const timer = setTimeout(() => {
      const next = visibleCount + 1;
      setVisibleCount(next);
      setMessages(FULL_THREAD.slice(0, next));
    }, delay);
    return () => clearTimeout(timer);
  }, [visibleCount, restored, runId]);

  const handleRestore = (id: string) => {
    setRestored(true);
    setMessages((prev) => restoreMessagesAtCheckpoint(prev, id));
  };

  const replay = () => {
    setRestored(false);
    setVisibleCount(1);
    setMessages(FULL_THREAD.slice(0, 1));
    setRunId((r) => r + 1);
  };

  const isDone = restored || visibleCount >= FULL_THREAD.length;

  return (
    <div className="mx-auto flex min-h-[255px] w-full max-w-md flex-col justify-start gap-3 p-2 pt-3 text-xs">
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={`${runId}-${msg.id}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      height: 0,
                      filter: 'blur(3px)',
                      overflow: 'hidden',
                      transition: {
                        height: { duration: 0.2, ease: EASE_OUT },
                        opacity: { duration: 0.14, ease: EASE_OUT },
                      },
                    }
              }
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="space-y-3 px-2"
            >
              {msg.role === 'user' ? (
                <div className="flex justify-end">
                  <Bubble align="end" variant="default">
                    <BubbleContent>{msg.text}</BubbleContent>
                  </Bubble>
                </div>
              ) : (
                <Bubble align="start" variant="ghost">
                  <BubbleContent>{msg.text}</BubbleContent>
                </Bubble>
              )}

              {msg.checkpoint && (
                <Checkpoint
                  label={msg.checkpoint.label}
                  timestamp={msg.checkpoint.timestamp}
                  onRestore={() => handleRestore(msg.id)}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isDone && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="flex items-center justify-between px-2 pt-1"
          >
            <span className="text-muted-foreground text-[11px]">
              {restored ? 'Rewound to checkpoint · later turns removed' : '\u00A0'}
            </span>
            <button
              type="button"
              onClick={replay}
              className="group/replay text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground focus-visible:ring-ring inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
            >
              <RotateCcw
                className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
                aria-hidden="true"
              />
              <span>Replay</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ConversationCheckpointDemo as CheckpointDemo };
export default ConversationCheckpointDemo;
