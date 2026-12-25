'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Copy, Check } from 'lucide-react';
import { Bubble, BubbleContent } from '@/components/ui/ai-elements/message-bubble';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MessageAlignContext = createContext<'start' | 'end'>('start');

export function Message({
  role,
  align,
  children,
  className,
}: {
  role?: 'user' | 'assistant';
  align?: 'start' | 'end';
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedAlign: 'start' | 'end' = align ?? (role === 'user' ? 'end' : 'start');

  return (
    <MessageAlignContext.Provider value={resolvedAlign}>
      <motion.div
        data-slot="message"
        data-align={resolvedAlign}
        layout={prefersReducedMotion ? false : 'position'}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className={cn(
          'group/message group/msg flex w-full min-w-0 gap-2.5',
          resolvedAlign === 'end' ? 'flex-row-reverse justify-start' : 'flex-row justify-start',
          className
        )}
      >
        {resolvedAlign === 'end' && role === 'user' && typeof children === 'string' ? (
          <Bubble align="end" variant="default">
            <BubbleContent>{children}</BubbleContent>
          </Bubble>
        ) : (
          children
        )}
      </motion.div>
    </MessageAlignContext.Provider>
  );
}

export function MessageGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex flex-col gap-1.5', className)}>{children}</div>;
}

export function MessageAvatar({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex w-7 shrink-0 items-end pb-0.5 group-has-[[data-slot=message-footer]]/message:pb-7',
        className
      )}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

export function MessageContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const align = useContext(MessageAlignContext);

  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col space-y-2 break-words text-xs leading-relaxed text-foreground',
        align === 'end' ? 'items-end' : 'items-start',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-[11px] font-medium text-muted-foreground',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const align = useContext(MessageAlignContext);

  return (
    <div
      data-slot="message-footer"
      className={cn(
        'flex items-center gap-1.5 text-[11px] text-muted-foreground',
        align === 'end' ? 'justify-end' : 'justify-start',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex items-center gap-0.5 pt-0.5', className)}>{children}</div>;
}

export function MessageAction({
  label,
  active,
  onClick,
  children,
  className,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-8 sm:min-h-7 min-w-8 sm:min-w-7 cursor-pointer items-center justify-center rounded-full px-1.5 text-[11px] text-muted-foreground [-webkit-tap-highlight-color:transparent]',
        'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'hover:bg-muted/70 hover:text-foreground active:scale-[0.96]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        active && 'text-foreground',
        className
      )}
    >
      {children}
    </button>
  );
}

export function MessageCopyButton({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Copied message' : 'Copy message'}
        className={cn(
          'group inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-normal text-muted-foreground',
          'opacity-0 transition-[opacity,background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover/msg:opacity-100 group-focus-within/msg:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
          'hover:bg-muted/70 hover:text-foreground active:scale-[0.96] [-webkit-tap-highlight-color:transparent]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          copied && 'opacity-100',
          className
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
            >
              <Check className="h-3 w-3 stroke-[2]" aria-hidden="true" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Copy className="h-3 w-3 stroke-[1.6]" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Message copied to clipboard' : ''}
      </span>
    </>
  );
}
