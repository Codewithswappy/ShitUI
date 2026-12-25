'use client';

import React, { createContext, useContext, useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { ArrowDown } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type DefaultScrollPosition = 'start' | 'end' | 'last-anchor';

interface ScrollerCtx {
  autoScroll: boolean;
  defaultScrollPosition: DefaultScrollPosition;
  scrollPreviousItemPeek: number;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  scrollable: { start: boolean; end: boolean };
  updateScrollState: () => void;
  scrollToMessage: (messageId: string) => boolean;
  scrollToEnd: () => void;
  scrollToStart: () => void;
  registerItem: (id: string, el: HTMLElement | null, isAnchor: boolean) => void;
  visibilityState: { currentAnchorId: string | null; visibleMessageIds: string[] };
}

const ScrollerContext = createContext<ScrollerCtx | null>(null);

export function useMessageScroller() {
  const ctx = useContext(ScrollerContext);
  if (!ctx) throw new Error('useMessageScroller must be used inside <MessageScrollerProvider>.');
  return {
    scrollToMessage: ctx.scrollToMessage,
    scrollToEnd: ctx.scrollToEnd,
    scrollToStart: ctx.scrollToStart,
  };
}

export function useMessageScrollerVisibility() {
  const ctx = useContext(ScrollerContext);
  if (!ctx) throw new Error('useMessageScrollerVisibility must be used inside <MessageScrollerProvider>.');
  return ctx.visibilityState;
}

export function useMessageScrollerScrollable() {
  const ctx = useContext(ScrollerContext);
  if (!ctx) throw new Error('useMessageScrollerScrollable must be used inside <MessageScrollerProvider>.');
  return ctx.scrollable;
}

export function MessageScrollerProvider({
  autoScroll = true,
  defaultScrollPosition = 'last-anchor',
  scrollPreviousItemPeek = 48,
  children,
}: {
  autoScroll?: boolean;
  defaultScrollPosition?: DefaultScrollPosition;
  scrollPreviousItemPeek?: number;
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<Map<string, { el: HTMLElement; isAnchor: boolean }>>(new Map());
  const [scrollable, setScrollable] = useState({ start: false, end: false });
  const [visibilityState, setVisibilityState] = useState<{
    currentAnchorId: string | null;
    visibleMessageIds: string[];
  }>({ currentAnchorId: null, visibleMessageIds: [] });

  const updateScrollState = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const start = vp.scrollTop > 8;
    const end = vp.scrollHeight - vp.scrollTop - vp.clientHeight > 24;
    setScrollable((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));

    const vpTop = vp.scrollTop;
    const vpBottom = vpTop + vp.clientHeight;
    let currentAnchorId: string | null = null;
    const visibleMessageIds: string[] = [];

    itemsRef.current.forEach(({ el, isAnchor }, id) => {
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (isAnchor && top <= vpTop + 24) {
        currentAnchorId = id;
      }
      if (bottom > vpTop && top < vpBottom) {
        visibleMessageIds.push(id);
      }
    });

    setVisibilityState((prev) => {
      if (
        prev.currentAnchorId === currentAnchorId &&
        prev.visibleMessageIds.length === visibleMessageIds.length &&
        prev.visibleMessageIds.every((id, idx) => id === visibleMessageIds[idx])
      ) {
        return prev;
      }
      return { currentAnchorId, visibleMessageIds };
    });
  }, []);

  const scrollToEnd = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  const scrollToStart = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  const scrollToMessage = useCallback(
    (messageId: string) => {
      const vp = viewportRef.current;
      const entry = itemsRef.current.get(messageId);
      if (!vp || !entry) return false;
      const top = Math.max(0, entry.el.offsetTop - scrollPreviousItemPeek);
      vp.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      return true;
    },
    [prefersReducedMotion, scrollPreviousItemPeek]
  );

  const registerItem = useCallback(
    (id: string, el: HTMLElement | null, isAnchor: boolean) => {
      if (el) {
        itemsRef.current.set(id, { el, isAnchor });
      } else {
        itemsRef.current.delete(id);
      }
    },
    []
  );

  const contextValue = useMemo(
    () => ({
      autoScroll,
      defaultScrollPosition,
      scrollPreviousItemPeek,
      viewportRef,
      scrollable,
      updateScrollState,
      scrollToMessage,
      scrollToEnd,
      scrollToStart,
      registerItem,
      visibilityState,
    }),
    [
      autoScroll,
      defaultScrollPosition,
      scrollPreviousItemPeek,
      scrollable,
      updateScrollState,
      scrollToMessage,
      scrollToEnd,
      scrollToStart,
      registerItem,
      visibilityState,
    ]
  );

  return (
    <ScrollerContext.Provider value={contextValue}>
      {children}
    </ScrollerContext.Provider>
  );
}

export function MessageScroller({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const existing = useContext(ScrollerContext);
  const inner = <div className={cn('relative w-full max-w-md', className)}>{children}</div>;
  return existing ? inner : <MessageScrollerProvider>{inner}</MessageScrollerProvider>;
}

export function MessageScrollerViewport({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = useContext(ScrollerContext);
  const isAtBottomRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const updateScrollState = ctx?.updateScrollState;
  const autoScroll = ctx?.autoScroll ?? true;
  const viewportRef = ctx?.viewportRef;

  const scheduleUpdate = useCallback(() => {
    if (!updateScrollState) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateScrollState();
    });
  }, [updateScrollState]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const vp = viewportRef?.current;
    if (!vp) return;

    scheduleUpdate();
    if (autoScroll && isAtBottomRef.current) {
      vp.scrollTop = vp.scrollHeight;
    }

    const observer = new ResizeObserver(() => {
      scheduleUpdate();
      if (autoScroll && isAtBottomRef.current) {
        vp.scrollTop = vp.scrollHeight;
      }
    });

    Array.from(vp.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [children, autoScroll, viewportRef, scheduleUpdate]);

  const handleScroll = () => {
    const vp = viewportRef?.current;
    if (vp) {
      isAtBottomRef.current = vp.scrollHeight - vp.scrollTop - vp.clientHeight <= 24;
    }
    scheduleUpdate();
  };

  return (
    <div
      ref={ctx?.viewportRef}
      tabIndex={0}
      role="region"
      aria-label="Messages"
      data-scrollable={ctx?.scrollable.start || ctx?.scrollable.end ? 'true' : 'false'}
      onScroll={handleScroll}
      className={cn(
        'relative max-h-80 overflow-y-auto rounded-xl px-2.5 py-1.5 scrollbar-thin',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        className
      )}
    >
      {children}
    </div>
  );
}

export function MessageScrollerContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="log"
      aria-relevant="additions"
      className={cn('space-y-4', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function MessageScrollerItem({
  messageId,
  scrollAnchor = false,
  children,
  className,
}: {
  messageId?: string;
  scrollAnchor?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = useContext(ScrollerContext);
  const itemRef = useRef<HTMLDivElement | null>(null);
  const anchoredRef = useRef(false);

  useEffect(() => {
    if (messageId) {
      ctx?.registerItem(messageId, itemRef.current, scrollAnchor);
    }
    if (scrollAnchor && !anchoredRef.current && itemRef.current && ctx?.viewportRef.current) {
      anchoredRef.current = true;
      const vp = ctx.viewportRef.current;
      const top = Math.max(0, itemRef.current.offsetTop - ctx.scrollPreviousItemPeek);
      vp.scrollTo({ top, behavior: 'smooth' });
    }
    return () => {
      if (messageId) ctx?.registerItem(messageId, null, false);
    };
  }, [messageId, scrollAnchor, ctx]);

  return (
    <div ref={itemRef} data-message-id={messageId} className={className}>
      {children}
    </div>
  );
}

export function MessageScrollerButton({ className }: { className?: string }) {
  const ctx = useContext(ScrollerContext);
  const prefersReducedMotion = useReducedMotion();
  const show = ctx ? ctx.scrollable.end : false;

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.92 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          onClick={() => ctx?.scrollToEnd()}
          aria-label="Scroll to bottom"
          className={cn(
            'group absolute bottom-2 left-1/2 flex h-8 w-8 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full',
            'bg-background/90 text-foreground shadow-[0_2px_8px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md',
            '[-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
            'hover:bg-background active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'dark:bg-neutral-900/90 dark:shadow-[0_2px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]',
            className
          )}
        >
          <ArrowDown
            className="h-3.5 w-3.5 stroke-[1.7] transition-transform duration-150 group-hover:translate-y-[1px]"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function MessageScrollerDemo() {
  const [items, setItems] = useState([
    'Turn 1: Check edge cache configuration.',
    'Turn 2: Cache key uses deployment commit hash.',
    'Turn 3: Scope cache key to public/images/**.',
    'Turn 4: Rebuild reduced image step from 3m52s to 18s.',
    'Turn 5: Verified production headers and CDN hit rate.',
    'Turn 6: Scroll up to inspect the floating jump button.',
  ]);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 p-4">
      <MessageScrollerProvider autoScroll>
        <MessageScroller>
          <MessageScrollerViewport className="max-h-44">
            <MessageScrollerContent className="space-y-2">
              {items.map((text, idx) => (
                <MessageScrollerItem key={idx} messageId={`m-${idx}`} scrollAnchor={idx === items.length - 1}>
                  <div className="rounded-xl bg-muted/55 px-3 py-2 text-xs text-foreground">
                    {text}
                  </div>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <button
        type="button"
        onClick={() =>
          setItems((prev) => [...prev, `Turn ${prev.length + 1}: Streamed update anchored cleanly.`])
        }
        className="inline-flex min-h-8 cursor-pointer items-center rounded-full bg-muted/65 px-3 py-1 text-[11px] font-normal text-foreground transition-colors hover:bg-muted active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Append turn
      </button>
    </div>
  );
}
