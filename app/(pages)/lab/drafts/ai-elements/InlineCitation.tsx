'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.3, bounce: 0 } as const;
const CARD_SHADOW =
  'shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),inset_0_0_8px_rgba(255,255,255,0.45),0_2px_10px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),inset_0_0_10px_rgba(255,255,255,0.035),0_8px_20px_-4px_rgba(0,0,0,0.55),0_1px_3px_rgba(0,0,0,0.35)]';

export interface InlineCitationSourceItem {
  id?: string;
  title: string;
  domain?: string;
  url: string;
  excerpt?: string;
  publishedAt?: string;
  faviconUrl?: string;
}

function getHostname(url: string, fallbackDomain?: string): string {
  if (fallbackDomain) return fallbackDomain.replace(/^www\./, '');
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getFaviconUrl(url: string): string | null {
  try {
    const hostname = new URL(url).hostname;
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`;
  } catch {
    return null;
  }
}

function CitationFavicon({
  url,
  src,
  className,
}: {
  url: string;
  src?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const faviconSrc = src ?? getFaviconUrl(url);

  if (!faviconSrc || failed) {
    return (
      <Globe
        className={cn('text-muted-foreground/75 h-3 w-3 shrink-0 stroke-[1.6]', className)}
        aria-hidden="true"
      />
    );
  }

  return (
    <span
      className={cn(
        'relative inline-flex h-3 w-3 shrink-0 items-center justify-center overflow-hidden rounded-full',
        className
      )}
      aria-hidden="true"
    >
      {!loaded && <Globe className="text-muted-foreground/60 h-2.5 w-2.5 stroke-[1.6]" />}
      <img
        src={faviconSrc}
        alt=""
        width={12}
        height={12}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'h-3 w-3 rounded-full object-cover',
          !prefersReducedMotion && 'transition-opacity duration-200',
          loaded ? 'opacity-100' : 'opacity-0'
        )}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Composable InlineCitation Context & Primitives                             */
/* -------------------------------------------------------------------------- */

interface CitationCtxValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
  isTouchRef: React.MutableRefObject<boolean>;
  triggerId: string;
  cardId: string;
  rootRef: React.RefObject<HTMLSpanElement | null>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
  sources: InlineCitationSourceItem[];
  activeIndex: number;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}

const CitationCtx = createContext<CitationCtxValue | null>(null);

function useCitationCtx() {
  const ctx = useContext(CitationCtx);
  if (!ctx) throw new Error('InlineCitation parts must be used inside <InlineCitationRoot>');
  return ctx;
}

export interface InlineCitationRootProps {
  sources?: InlineCitationSourceItem[];
  delay?: number;
  closeDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function InlineCitationRoot({
  sources = [],
  delay = 65,
  closeDelay = 200,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: InlineCitationRootProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [activeIndex, setActiveIndex] = useState(0);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isTouchRef = useRef(false);
  const baseId = useId();

  const open = controlledOpen ?? internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange]
  );

  const cancelTimers = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const scheduleOpen = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (open) return;
    openTimerRef.current = setTimeout(() => setOpen(true), delay);
  }, [delay, open, setOpen]);

  const scheduleClose = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay, setOpen]);

  useEffect(() => () => cancelTimers(), [cancelTimers]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!rootRef.current?.contains(target) && !cardRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <CitationCtx.Provider
      value={{
        open,
        setOpen,
        scheduleOpen,
        scheduleClose,
        cancelTimers,
        isTouchRef,
        triggerId: `${baseId}-trigger`,
        cardId: `${baseId}-card`,
        rootRef,
        triggerRef,
        cardRef,
        sources,
        activeIndex: Math.min(activeIndex, Math.max(0, sources.length - 1)),
        setActiveIndex,
      }}
    >
      <span
        ref={rootRef}
        onPointerDown={(e) => {
          isTouchRef.current = e.pointerType === 'touch';
        }}
        onMouseEnter={() => {
          if (!isTouchRef.current) scheduleOpen();
        }}
        onMouseLeave={() => {
          if (!isTouchRef.current) scheduleClose();
        }}
        className={cn('relative inline align-baseline', className)}
      >
        {children}
      </span>
    </CitationCtx.Provider>
  );
}

/**
 * Highlights the exact claim span backed by the citation.
 */
export function InlineCitationText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { open } = useCitationCtx();
  return (
    <span
      className={cn(
        'decoration-foreground/25 rounded-[3px] px-0.5 -mx-0.5 underline decoration-dotted underline-offset-[3px] transition-[background-color,text-decoration-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
        open && 'bg-primary/[0.08] decoration-primary/70',
        className
      )}
    >
      {children}
    </span>
  );
}

export type InlineCitationVariant = 'number' | 'pill' | 'bracket';

export interface InlineCitationCardTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: InlineCitationVariant;
  index?: number;
  label?: string;
}

export function InlineCitationCardTrigger({
  variant = 'number',
  index = 1,
  label,
  children,
  className,
  ...props
}: InlineCitationCardTriggerProps) {
  const {
    open,
    setOpen,
    scheduleOpen,
    scheduleClose,
    triggerId,
    cardId,
    triggerRef,
    rootRef,
    cardRef,
    sources,
  } = useCitationCtx();
  const prefersReducedMotion = useReducedMotion();

  const primary = sources[0];
  const domain = label ?? (primary ? getHostname(primary.url, primary.domain) : `Source ${index}`);
  const extraCount = sources.length > 1 ? sources.length - 1 : 0;

  const defaultAriaLabel =
    variant === 'pill'
      ? `Citation: ${domain}${extraCount > 0 ? ` and ${extraCount} more` : ''}`
      : `Citation ${index}: ${primary?.title ?? domain}`;

  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      aria-expanded={open}
      aria-controls={open ? cardId : undefined}
      aria-label={props['aria-label'] ?? defaultAriaLabel}
      onFocus={(e) => {
        props.onFocus?.(e);
        if (e.currentTarget.matches(':focus-visible')) scheduleOpen();
      }}
      onBlur={(e) => {
        props.onBlur?.(e);
        const next = e.relatedTarget as Node | null;
        if (!rootRef.current?.contains(next) && !cardRef.current?.contains(next)) {
          scheduleClose();
        }
      }}
      onClick={(e) => {
        props.onClick?.(e);
        setOpen(!open);
      }}
      className={cn(
        'group/cit focus-visible:ring-ring focus-visible:ring-offset-background relative mx-0.5 inline-flex cursor-pointer items-center justify-center align-baseline tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] select-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none active:scale-[0.96]',
        // Extended touch target without inflating inline line-height
        'before:absolute before:-inset-1.5 before:content-[""] sm:before:hidden [@media(pointer:coarse)]:before:block',
        variant === 'number' &&
          'bg-muted/80 text-foreground/85 hover:bg-foreground hover:text-background dark:hover:bg-foreground dark:hover:text-background -top-[1px] h-[17px] min-w-[17px] rounded-full border-[0.5px] border-border/75 px-1 text-[10px] font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_0_3px_rgba(255,255,255,0.3)] hover:shadow-none dark:bg-muted/45 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),inset_0_0_3px_rgba(255,255,255,0.04)]',
        variant === 'bracket' &&
          'text-primary hover:bg-primary/10 rounded-[4px] px-1 py-0 text-[11px] font-medium',
        variant === 'pill' &&
          'border-border/75 bg-muted/45 text-foreground/90 hover:bg-muted/80 hover:border-border hover:text-foreground gap-1 rounded-full border-[0.5px] px-2 py-[1.5px] text-[10.5px] font-normal shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_0_4px_rgba(255,255,255,0.3)] hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),inset_0_0_5px_rgba(255,255,255,0.35)] dark:bg-muted/35 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),inset_0_0_4px_rgba(255,255,255,0.03)] dark:hover:bg-muted/65 dark:hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),inset_0_0_5px_rgba(255,255,255,0.05)]',
        open &&
          (variant === 'number'
            ? 'bg-foreground text-background dark:bg-foreground dark:text-background shadow-none'
            : variant === 'bracket'
              ? 'bg-primary/14'
              : 'bg-muted/85 border-border'),
        className
      )}
      {...props}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={variant}
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 0.92, filter: 'blur(2px)' }
          }
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.92, filter: 'blur(2px)' }
          }
          transition={{ duration: 0.14, ease: EASE_OUT }}
          className="inline-flex items-center gap-1"
        >
          {children ??
            (variant === 'pill' ? (
              <>
                {primary && (
                  <CitationFavicon
                    url={primary.url}
                    src={primary.faviconUrl}
                    className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cit:scale-110"
                  />
                )}
                <span className="max-w-[110px] truncate">{domain}</span>
                {extraCount > 0 && (
                  <span className="text-muted-foreground text-[9.5px] font-medium">
                    +{extraCount}
                  </span>
                )}
              </>
            ) : variant === 'bracket' ? (
              `[${index}]`
            ) : (
              index
            ))}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export interface InlineCitationCardBodyProps {
  children?: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'bottom';
  className?: string;
}

export function InlineCitationCardBody({
  children,
  align = 'center',
  side = 'top',
  className,
}: InlineCitationCardBodyProps) {
  const {
    open,
    cardId,
    triggerId,
    triggerRef,
    cardRef,
    scheduleOpen,
    scheduleClose,
    sources,
    activeIndex,
  } = useCitationCtx();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    resolvedSide: 'top' | 'bottom';
    resolvedAlign: 'start' | 'center' | 'end';
    ready: boolean;
  }>({
    top: 0,
    left: 0,
    resolvedSide: side,
    resolvedAlign: align,
    ready: false,
  });

  useEffect(() => setMounted(true), []);

  const updatePosition = useCallback(() => {
    const tEl = triggerRef.current;
    const cEl = cardRef.current;
    if (!tEl || !cEl) return;

    const t = tEl.getBoundingClientRect();
    const c = cEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const pad = 8;

    let resolvedSide: 'top' | 'bottom' = side;
    if (side === 'top' && t.top - gap - c.height < pad && t.bottom + gap + c.height <= vh - pad) {
      resolvedSide = 'bottom';
    } else if (
      side === 'bottom' &&
      t.bottom + gap + c.height > vh - pad &&
      t.top - gap - c.height >= pad
    ) {
      resolvedSide = 'top';
    }

    const top =
      resolvedSide === 'top'
        ? Math.max(pad, t.top - gap - c.height)
        : Math.min(t.bottom + gap, vh - c.height - pad);

    let resolvedAlign: 'start' | 'center' | 'end' = align;
    let left =
      align === 'start'
        ? t.left
        : align === 'end'
          ? t.right - c.width
          : t.left + t.width / 2 - c.width / 2;

    if (left < pad) {
      resolvedAlign = 'start';
      left = pad;
    } else if (left + c.width > vw - pad) {
      resolvedAlign = 'end';
      left = vw - c.width - pad;
    }

    setPos({ top, left, resolvedSide, resolvedAlign, ready: true });
  }, [align, side, triggerRef, cardRef]);

  useLayoutEffect(() => {
    if (!open) {
      setPos((p) => ({ ...p, ready: false }));
      return;
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition, activeIndex]);

  if (!mounted) return null;

  const isTop = pos.resolvedSide === 'top';
  const activeSource = sources[activeIndex];
  const originX =
    pos.resolvedAlign === 'start' ? 'left' : pos.resolvedAlign === 'end' ? 'right' : 'center';

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={cardRef}
          id={cardId}
          role="region"
          aria-labelledby={triggerId}
          onMouseEnter={scheduleOpen}
          onMouseLeave={scheduleClose}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (!cardRef.current?.contains(next) && !triggerRef.current?.contains(next)) {
              scheduleClose();
            }
          }}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: isTop ? 10 : -10,
                  scale: 0.96,
                  clipPath: isTop
                    ? 'inset(100% 0% 0% 0% round 10px)'
                    : 'inset(0% 0% 100% 0% round 10px)',
                  filter: 'blur(3px)',
                }
          }
          animate={{
            opacity: pos.ready ? 1 : 0,
            y: 0,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 10px)',
            filter: 'blur(0px)',
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: isTop ? 6 : -6,
                  scale: 0.97,
                  clipPath: isTop
                    ? 'inset(100% 0% 0% 0% round 10px)'
                    : 'inset(0% 0% 100% 0% round 10px)',
                  filter: 'blur(2px)',
                  transition: { duration: 0.16, ease: EASE_OUT },
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.1 }
              : {
                  type: 'spring',
                  duration: 0.36,
                  bounce: 0,
                  opacity: { duration: 0.18, ease: EASE_OUT },
                  filter: { duration: 0.2, ease: EASE_OUT },
                }
          }
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 9999,
            transformOrigin: `${isTop ? 'bottom' : 'top'} ${originX}`,
          }}
          className={cn(
            'w-52 max-w-[calc(100vw-16px)] rounded-[10px] border-[0.5px] border-neutral-200 bg-neutral-100 p-2 text-left dark:border-neutral-700 dark:bg-neutral-800',
            // Hover bridge across the 6px gap so moving the cursor from trigger to card never drops hover
            'before:absolute before:inset-x-0 before:h-3 before:content-[""]',
            isTop ? 'before:-bottom-3' : 'before:-top-3',
            CARD_SHADOW,
            className
          )}
        >
          {children ?? (activeSource ? <InlineCitationCarousel /> : null)}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/**
 * Multi-source carousel inside InlineCitationCardBody with keyboard & touch prev/next controls
 * and smooth measured height transitions.
 */
export function InlineCitationCarousel({ className }: { className?: string }) {
  const { sources, activeIndex, setActiveIndex, cardId } = useCitationCtx();
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState<1 | -1>(1);
  const innerRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const [contentHeight, setContentHeight] = useState<number | 'auto'>('auto');

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect.height;
      if (h && h > 0) setContentHeight(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (sources.length === 0) return null;

  const total = sources.length;
  const current = sources[activeIndex] ?? sources[0];

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((i) => (i - 1 + total) % total);
  };

  const goNext = () => {
    setDirection(1);
    setActiveIndex((i) => (i + 1) % total);
  };

  return (
    <div
      className={cn('space-y-1.5', className)}
      onKeyDown={(e) => {
        if (total <= 1) return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
      }}
    >
      <motion.div
        animate={prefersReducedMotion || contentHeight === 'auto' ? undefined : { height: contentHeight }}
        transition={SPRING_SNAPPY}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (total <= 1 || touchStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX;
          if (endX === undefined) return;
          const delta = endX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(delta) > 32) {
            if (delta < 0) goNext();
            else goPrev();
          }
        }}
        className="relative overflow-hidden"
      >
        <div ref={innerRef}>
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={current.id ?? current.url ?? activeIndex}
              custom={direction}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 20, scale: 0.96, filter: 'blur(5px)' }
              }
              animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -20, scale: 0.96, filter: 'blur(5px)' }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : {
                      type: 'spring',
                      duration: 0.34,
                      bounce: 0,
                      opacity: { duration: 0.18, ease: EASE_OUT },
                      filter: { duration: 0.22, ease: EASE_OUT },
                    }
              }
            >
              <InlineCitationSource source={current} hideLink />
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {total > 1 && (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous source"
                className="group/arrow text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.09] relative inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-transparent transition-[background-color,color,transform] duration-150 before:absolute before:-inset-1 before:content-[''] focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94] sm:before:hidden [@media(pointer:coarse)]:before:block"
              >
                <ChevronLeft
                  className="h-3 w-3 stroke-[1.8] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/arrow:-translate-x-[1px]"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next source"
                className="group/arrow text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.09] relative inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-transparent transition-[background-color,color,transform] duration-150 before:absolute before:-inset-1 before:content-[''] focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94] sm:before:hidden [@media(pointer:coarse)]:before:block"
              >
                <ChevronRight
                  className="h-3 w-3 stroke-[1.8] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/arrow:translate-x-[1px]"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex items-center gap-1" role="group" aria-label="Source slides">
              {sources.map((src, idx) => {
                const isDotActive = idx === activeIndex;
                return (
                  <button
                    key={src.id ?? src.url ?? idx}
                    type="button"
                    aria-current={isDotActive ? 'true' : undefined}
                    aria-label={`Source ${idx + 1} of ${total}`}
                    onClick={() => {
                      setDirection(idx >= activeIndex ? 1 : -1);
                      setActiveIndex(idx);
                    }}
                    className="focus-visible:ring-ring relative inline-flex min-h-6 cursor-pointer items-center justify-center rounded-full px-[1px] focus-visible:ring-2 focus-visible:outline-none active:scale-95"
                  >
                    <motion.span
                      layout
                      transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
                      className={cn(
                        'relative block h-1 rounded-full transition-colors duration-150',
                        isDotActive ? 'w-3' : 'bg-muted-foreground/35 hover:bg-muted-foreground/65 w-1'
                      )}
                    >
                      {isDotActive && (
                        <motion.span
                          layoutId={`citation-dot-${cardId}`}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: 'spring', duration: 0.34, bounce: 0 }
                          }
                          className="bg-foreground/85 absolute inset-0 rounded-full"
                        />
                      )}
                    </motion.span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <a
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link text-primary focus-visible:ring-ring ml-auto inline-flex min-h-5 items-center gap-0.5 rounded text-[10.5px] font-medium transition-transform duration-150 hover:underline focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] [@media(pointer:coarse)]:min-h-7"
        >
          <span>Visit</span>
          <span className="sr-only"> {current.title} (opens in a new tab)</span>
          <ArrowUpRight
            className="h-3 w-3 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-[1.5px] group-hover/link:-translate-y-[1.5px]"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}

export function InlineCitationSource({
  source,
  hideLink = false,
  className,
}: {
  source: InlineCitationSourceItem;
  hideLink?: boolean;
  className?: string;
}) {
  const domain = getHostname(source.url, source.domain);

  return (
    <div className={cn('space-y-0.5', className)}>
      <div className="flex items-center gap-1.5">
        <CitationFavicon url={source.url} src={source.faviconUrl} />
        <span className="text-muted-foreground truncate text-[10px] font-medium">{domain}</span>
      </div>

      <p className="text-foreground pt-0.5 text-[11.5px] leading-snug font-semibold tracking-[-0.01em]">
        {source.title}
      </p>

      {source.excerpt && <InlineCitationQuote>{source.excerpt}</InlineCitationQuote>}

      {!hideLink && (
        <div className="flex justify-end pt-1">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link text-primary focus-visible:ring-ring inline-flex min-h-5 items-center gap-0.5 rounded text-[10.5px] font-medium transition-transform duration-150 hover:underline focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96] [@media(pointer:coarse)]:min-h-7"
          >
            <span>Visit</span>
            <span className="sr-only"> {source.title} (opens in a new tab)</span>
            <ArrowUpRight
              className="h-3 w-3 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-[1.5px] group-hover/link:-translate-y-[1.5px]"
              aria-hidden="true"
            />
          </a>
        </div>
      )}
    </div>
  );
}

export function InlineCitationQuote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-muted-foreground/90 line-clamp-2 text-[10.5px] leading-[1.4]',
        className
      )}
    >
      {children}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Convenience Standalone Component (backward-compatible + multi-source)      */
/* -------------------------------------------------------------------------- */

export interface InlineCitationProps {
  index?: number;
  title?: string;
  domain?: string;
  excerpt?: string;
  href?: string;
  publishedAt?: string;
  sources?: InlineCitationSourceItem[];
  variant?: InlineCitationVariant;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'bottom';
  className?: string;
}

export function InlineCitation({
  index = 1,
  title,
  domain,
  excerpt,
  href,
  publishedAt,
  sources,
  variant = 'number',
  align = 'center',
  side = 'top',
  className,
}: InlineCitationProps) {
  const resolvedSources: InlineCitationSourceItem[] =
    sources && sources.length > 0
      ? sources
      : title && href
        ? [{ title, domain, excerpt, url: href, publishedAt }]
        : [];

  return (
    <InlineCitationRoot sources={resolvedSources}>
      <InlineCitationCardTrigger variant={variant} index={index} className={className} />
      <InlineCitationCardBody align={align} side={side} />
    </InlineCitationRoot>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase                                                               */
/* -------------------------------------------------------------------------- */

const MULTI_SOURCES: InlineCitationSourceItem[] = [
  {
    title: 'React Server Components & Streaming',
    domain: 'react.dev',
    url: 'https://react.dev/reference/rsc/server-components',
    excerpt:
      'Server Components render ahead of time, keeping bundle size zero for server-only dependencies.',
    publishedAt: '2025',
  },
  {
    title: 'App Router Streaming Architecture',
    domain: 'nextjs.org',
    url: 'https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming',
    excerpt:
      'Streaming lets you progressively render UI from the server, sending chunks as data resolves.',
    publishedAt: '2025',
  },
  {
    title: 'AI SDK UI Message Streams',
    domain: 'ai-sdk.dev',
    url: 'https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol',
    excerpt:
      'Source URL parts stream inline alongside assistant text so citations appear as claims arrive.',
    publishedAt: '2025',
  },
];

export default function InlineCitationDemo() {
  const [variant, setVariant] = useState<InlineCitationVariant>('number');

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 p-3 text-xs">
      {/* Compact Header + Gliding Variant Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          Inline Citations · Hover, tap, or Tab
        </span>
        <div
          role="group"
          aria-label="Citation marker style"
          className="border-border/70 bg-muted/60 inline-flex rounded-full border-[0.5px] p-0.5"
        >
          {(['number', 'pill', 'bracket'] as const).map((v) => {
            const active = variant === v;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={active}
                onClick={() => setVariant(v)}
                className={cn(
                  'focus-visible:ring-ring relative min-h-6 cursor-pointer rounded-full px-2.5 text-[10.5px] font-medium capitalize transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="citation-variant-pill"
                    transition={SPRING_SNAPPY}
                    className="bg-background shadow-xs absolute inset-0 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{v}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified Grounded Response Card */}
      <div
        className={cn(
          'border-border/80 bg-card/95 space-y-2.5 rounded-xl border-[0.5px] p-3.5',
          CARD_SHADOW
        )}
      >
        <p className="text-foreground/90 text-[12.5px] leading-relaxed">
          Annual enterprise plans include a 20% volume discount for 15+ seats
          <InlineCitation
            index={1}
            variant={variant}
            domain="react.dev"
            title="Enterprise Volume Pricing Policy"
            excerpt="Organizations purchasing 15+ annual seats automatically receive a 20% tier discount and onboarding credits."
            href="https://react.dev"
            publishedAt="Q4 2025"
          />
          with zero-downtime SSO provisioning
          <InlineCitation
            index={2}
            variant={variant}
            domain="nextjs.org"
            title="SAML 2.0 & SCIM Directory Sync"
            excerpt="Workspaces support Okta, Entra ID, and Google Workspace directory sync out of the box."
            href="https://nextjs.org"
          />
          . Modern AI interfaces also stream{' '}
          <InlineCitationRoot sources={MULTI_SOURCES}>
            <InlineCitationText>
              server-rendered UI and source citations progressively
            </InlineCitationText>
            <InlineCitationCardTrigger variant={variant === 'bracket' ? 'bracket' : 'pill'} index={3} />
            <InlineCitationCardBody />
          </InlineCitationRoot>{' '}
          so readers can verify claims inline.
        </p>

        <div className="border-border/50 text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-[10px]">
          <span>Single source (`1`, `2`) · Multi-source carousel (`+2`)</span>
          <span>ArrowLeft / ArrowRight · Esc to close</span>
        </div>
      </div>
    </div>
  );
}
