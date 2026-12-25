'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MessageSquareDashed } from 'lucide-react';
import { MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton } from '@/components/ui/ai-elements/message-scroller';
import { Message, MessageContent, MessageHeader, MessageFooter, MessageActions, MessageAction, MessageCopyButton } from '@/components/ui/ai-elements/chat-message';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';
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
