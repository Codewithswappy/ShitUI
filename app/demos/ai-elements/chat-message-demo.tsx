'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
import { Avatar, AvatarFallback, AvatarImage, AvatarBadge } from '@/components/ui/components/avatar';
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageActions, MessageAction, MessageCopyButton } from '@/components/ui/ai-elements/chat-message';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

const REPLY_TEXT =
  'Added regional edge caching for static locale lookups, cutting p95 middleware latency by 38%.';

export function ChatMessageDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-4 p-2">
      <Message align="end">
        <MessageAvatar>
          <Avatar size="sm">
            <AvatarImage src={NOTIONIST('Noah')} alt="Noah" />
            <AvatarFallback>NH</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble align="end" variant="default">
            <BubbleContent>How did you reduce middleware latency?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>

      <Message align="start">
        <MessageAvatar>
          <Avatar size="sm">
            <AvatarImage src={NOTIONIST('Avery')} alt="Assistant" />
            <AvatarFallback>AI</AvatarFallback>
            <AvatarBadge aria-label="Online" />
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble align="start" variant="secondary">
            <BubbleContent>{REPLY_TEXT}</BubbleContent>
          </Bubble>
          <MessageFooter>
            <MessageActions>
              <MessageCopyButton value={REPLY_TEXT} className="opacity-100" />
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
    </div>
  );
}

export default ChatMessageDemo;
