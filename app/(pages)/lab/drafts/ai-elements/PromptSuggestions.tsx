'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface SuggestionsProps extends React.ComponentProps<'div'> {
  /**
   * Wrap chips onto multiple lines instead of horizontal scroll with edge fade.
   */
  wrap?: boolean;
}

/**
 * Horizontal scrolling row of `Suggestion` buttons with dynamic left/right edge fade.
 */
export function Suggestions({
  className,
  children,
  wrap = false,
  onScroll,
  ...props
}: SuggestionsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });

  const updateFade = useCallback(() => {
    const el = scrollRef.current;
    if (!el || wrap) {
      setFade((prev) => (prev.left || prev.right ? { left: false, right: false } : prev));
      return;
    }
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setFade((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    );
  }, [wrap]);

  useEffect(() => {
    updateFade();
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(updateFade);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateFade, children]);

  const maskImage =
    !wrap && (fade.left || fade.right)
      ? `linear-gradient(to right, ${
          fade.left ? 'transparent 0px, black 22px' : 'black 0px'
        }, ${
          fade.right ? 'black calc(100% - 22px), transparent 100%' : 'black 100%'
        })`
      : undefined;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;

    const container = scrollRef.current;
    if (!container) return;
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
    );
    if (buttons.length === 0) return;

    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIndex === -1) return;

    e.preventDefault();
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length;
    else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = buttons.length - 1;

    const target = buttons[nextIndex];
    target.focus();
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  };

  return (
    <div
      ref={scrollRef}
      role="group"
      aria-label="Prompt suggestions"
      onKeyDown={handleKeyDown}
      onScroll={(e) => {
        updateFade();
        onScroll?.(e);
      }}
      style={
        maskImage
          ? {
              maskImage,
              WebkitMaskImage: maskImage,
            }
          : undefined
      }
      className={cn(
        'flex w-full items-center gap-1.5 px-1 py-1.5 scroll-px-4 scroll-smooth',
        wrap
          ? 'flex-wrap'
          : 'touch-pan-x overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SuggestionProps {
  /**
   * Single prompt text sent when clicked (shadcn AI Elements API).
   */
  suggestion?: string;
  /**
   * Optional array of prompts (convenience / backward-compatible API).
   */
  items?: string[];
  onClick?: (suggestion: string) => void;
  onSelect?: (suggestion: string) => void;
  variant?: 'outline' | 'secondary' | 'ghost';
  size?: 'sm' | 'default';
  icon?: React.ReactNode;
  showIcon?: boolean;
  disabled?: boolean;
  index?: number;
  className?: string;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<SuggestionProps['variant']>, string> = {
  outline:
    'border-[0.5px] border-border/80 bg-background text-foreground/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] hover:border-border hover:bg-muted/70 hover:text-foreground dark:bg-card/80 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] dark:hover:bg-muted/55',
  secondary:
    'border-[0.5px] border-transparent bg-foreground/[0.065] text-foreground/90 hover:bg-foreground/[0.11] hover:text-foreground dark:bg-foreground/[0.09] dark:hover:bg-foreground/[0.15]',
  ghost:
    'border-[0.5px] border-transparent bg-transparent text-foreground/75 hover:bg-foreground/[0.055] hover:text-foreground',
};

const SIZE_CLASSES: Record<NonNullable<SuggestionProps['size']>, string> = {
  sm: 'min-h-8 sm:min-h-7 [@media(pointer:coarse)]:min-h-9 px-2.5 py-1 text-[11px]',
  default: 'min-h-9 sm:min-h-8 [@media(pointer:coarse)]:min-h-10 px-3 py-1.5 text-xs',
};

/**
 * A short prompt button that sends its label to the agent in one click.
 */
export function Suggestion({
  suggestion,
  items,
  onClick,
  onSelect,
  variant = 'outline',
  size = 'sm',
  icon,
  showIcon = true,
  disabled = false,
  index = 0,
  className,
  children,
}: SuggestionProps) {
  const prefersReducedMotion = useReducedMotion();

  if (items) {
    return (
      <Suggestions wrap className={className}>
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, idx) => (
            <Suggestion
              key={item}
              suggestion={item}
              variant={variant}
              size={size}
              icon={icon}
              showIcon={showIcon}
              disabled={disabled}
              index={idx}
              onClick={onClick}
              onSelect={onSelect}
            />
          ))}
        </AnimatePresence>
      </Suggestions>
    );
  }

  const label = children ?? suggestion ?? '';
  const value = suggestion ?? (typeof children === 'string' ? children : '');

  const handlePress = () => {
    if (disabled) return;
    onClick?.(value);
    onSelect?.(value);
  };

  return (
    <motion.button
      type="button"
      disabled={disabled}
      layout={prefersReducedMotion ? false : 'position'}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 3, scale: 0.96, filter: 'blur(2px)' }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
      }
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -2, scale: 0.97, filter: 'blur(2px)' }
      }
      transition={{
        duration: 0.16,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.025, 0.15),
        ease: EASE_OUT,
      }}
      onClick={handlePress}
      className={cn(
        'group/suggestion inline-flex max-w-[calc(100vw-3rem)] sm:max-w-none shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-full font-normal leading-[1.35] transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
    >
      <span className="truncate">{label}</span>
      {showIcon && (
        <span
          className="inline-flex shrink-0 items-center text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/suggestion:translate-x-[1.5px] group-hover/suggestion:-translate-y-[1.5px] group-hover/suggestion:text-foreground"
          aria-hidden="true"
        >
          {icon ?? <ArrowUpRight className="h-3 w-3 stroke-[1.6]" />}
        </span>
      )}
    </motion.button>
  );
}

const SCROLL_SUGGESTIONS = [
  'Summarize this PR diff',
  'Check renewal discount tiers',
  'Write unit tests for auth',
  'Explain the rate limiter',
  'Draft release notes for v2.4',
  'Audit SQL query indexes',
];

const COMPACT_SUGGESTIONS = [
  'Draft proposal email',
  'Calculate total savings',
  'Compare annual vs monthly',
];

export default function SuggestionDemo() {
  const [lastSent, setLastSent] = useState<string | null>(null);
  const [visibleRow, setVisibleRow] = useState(true);
  const [compactItems, setCompactItems] = useState(COMPACT_SUGGESTIONS);
  const prefersReducedMotion = useReducedMotion();

  const handleDismissableClick = (prompt: string) => {
    setLastSent(prompt);
    setCompactItems((prev) => prev.filter((item) => item !== prompt));
  };

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* 1. Horizontal Scroll with Edge Fade + Open/Close */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              1. Horizontal Scroll Row (`Suggestions` + `scroll-fade`)
            </p>
            <button
              type="button"
              onClick={() => setVisibleRow((v) => !v)}
              aria-expanded={visibleRow}
              className="inline-flex min-h-7 sm:min-h-6 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/70 bg-background px-2 text-[10px] font-normal text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:bg-muted/70 hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {visibleRow ? (
                <>
                  <EyeOff className="h-2.5 w-2.5 stroke-[1.7]" aria-hidden="true" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-2.5 w-2.5 stroke-[1.7]" aria-hidden="true" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {visibleRow && (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="overflow-hidden"
              >
                <Suggestions>
                  {SCROLL_SUGGESTIONS.map((item, idx) => (
                    <Suggestion
                      key={item}
                      suggestion={item}
                      index={idx}
                      onClick={setLastSent}
                    />
                  ))}
                </Suggestions>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="min-h-5" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {lastSent && (
                <motion.p
                  key={lastSent}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                  className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
                >
                  <Sparkles className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">
                    Sent: <span className="font-medium text-foreground">{lastSent}</span>
                  </span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* 2. Wrapped Chips (Click to Send & Disappear) */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              2. Wrapped Chips (Click to Send &amp; Dismiss)
            </p>
            {compactItems.length < COMPACT_SUGGESTIONS.length && (
              <button
                type="button"
                onClick={() => setCompactItems(COMPACT_SUGGESTIONS)}
                className="inline-flex min-h-7 sm:min-h-6 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/70 bg-background px-2 text-[10px] font-normal text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:bg-muted/70 hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="h-2.5 w-2.5 stroke-[1.7]" aria-hidden="true" />
                <span>Restore</span>
              </button>
            )}
          </div>
          <Suggestions wrap>
            <AnimatePresence initial={false} mode="popLayout">
              {compactItems.map((item, idx) => (
                <Suggestion
                  key={item}
                  suggestion={item}
                  index={idx}
                  onClick={handleDismissableClick}
                />
              ))}
            </AnimatePresence>
          </Suggestions>
        </section>

        {/* 3. Variants & States */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            3. Variants &amp; Disabled State
          </p>
          <Suggestions wrap>
            <Suggestion suggestion="Outline (default)" variant="outline" onClick={setLastSent} />
            <Suggestion suggestion="Secondary" variant="secondary" onClick={setLastSent} />
            <Suggestion suggestion="Ghost" variant="ghost" onClick={setLastSent} />
            <Suggestion suggestion="Disabled" disabled onClick={setLastSent} />
          </Suggestions>
        </section>
      </div>
    </div>
  );
}
