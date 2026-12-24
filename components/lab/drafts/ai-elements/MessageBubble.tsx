'use client';

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { Badge } from './StatusBadge';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type BubbleVariant =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'tinted'
  | 'outline'
  | 'ghost'
  | 'destructive';

const BUBBLE_CONTENT_VARIANTS: Record<BubbleVariant, string> = {
  default:
    '*:data-[slot=bubble-content]:bg-blue-600 *:data-[slot=bubble-content]:text-white dark:*:data-[slot=bubble-content]:bg-blue-600 dark:*:data-[slot=bubble-content]:text-white [&>[data-slot=bubble-content]:is(button,a):hover]:bg-blue-700 [&_[data-slot=bubble-tail]]:text-blue-600',
  secondary:
    '*:data-[slot=bubble-content]:bg-neutral-200 *:data-[slot=bubble-content]:text-neutral-900 dark:*:data-[slot=bubble-content]:bg-neutral-800 dark:*:data-[slot=bubble-content]:text-neutral-100 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-neutral-300/80 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-neutral-700 [&_[data-slot=bubble-tail]]:text-neutral-200 dark:[&_[data-slot=bubble-tail]]:text-neutral-800',
  muted:
    '*:data-[slot=bubble-content]:bg-[#eaeaea] *:data-[slot=bubble-content]:text-neutral-600 dark:*:data-[slot=bubble-content]:bg-[#262629] dark:*:data-[slot=bubble-content]:text-neutral-400 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[#e2e2e2] dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-[#2e2e32] [&_[data-slot=bubble-tail]]:text-[#eaeaea] dark:[&_[data-slot=bubble-tail]]:text-[#262629]',
  tinted:
    '*:data-[slot=bubble-content]:bg-sky-100 *:data-[slot=bubble-content]:text-sky-950 dark:*:data-[slot=bubble-content]:bg-sky-950 dark:*:data-[slot=bubble-content]:text-sky-100 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-sky-200/80 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-sky-900 [&_[data-slot=bubble-tail]]:text-sky-100 dark:[&_[data-slot=bubble-tail]]:text-sky-950',
  outline:
    '*:data-[slot=bubble-content]:border *:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-background *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/50 [&_[data-slot=bubble-tail]]:text-background',
  ghost:
    'max-w-full *:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/40 [&_[data-slot=bubble-tail]]:hidden',
  destructive:
    '*:data-[slot=bubble-content]:bg-rose-100 *:data-[slot=bubble-content]:text-rose-800 dark:*:data-[slot=bubble-content]:bg-rose-950 dark:*:data-[slot=bubble-content]:text-rose-200 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-rose-200/80 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-rose-900 [&_[data-slot=bubble-tail]]:text-rose-100 dark:[&_[data-slot=bubble-tail]]:text-rose-950',
};

export function BubbleGroup({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="bubble-group"
      className={cn(
        'flex min-w-0 flex-col gap-1.5',
        '[&>[data-slot=bubble]:not(:last-child)_[data-slot=bubble-tail]]:hidden',
        className
      )}
      {...props}
    />
  );
}

export interface BubbleProps
  extends Omit<
    React.ComponentProps<'div'>,
    'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
  > {
  align?: 'start' | 'end';
  variant?: BubbleVariant;
  tail?: boolean;
}

export function Bubble({
  align = 'start',
  variant = 'default',
  tail = true,
  className,
  children,
  ...props
}: BubbleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      data-tail={tail ? 'true' : 'false'}
      layout={prefersReducedMotion ? false : 'position'}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 5, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.98, transition: { duration: 0.12, ease: EASE_OUT } }
      }
      transition={{ duration: 0.18, ease: EASE_OUT }}
      style={{ transformOrigin: align === 'end' ? 'bottom right' : 'bottom left' }}
      className={cn(
        'group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1',
        'group-data-[align=end]/message:self-end data-[align=end]:self-end data-[variant=ghost]:max-w-full',
        'data-[tail=false]:[&_[data-slot=bubble-tail]]:hidden',
        BUBBLE_CONTENT_VARIANTS[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}

function BubbleTail() {
  return (
    <svg
      data-slot="bubble-tail"
      aria-hidden="true"
      viewBox="0 0 24 16"
      fill="currentColor"
      className="pointer-events-none absolute bottom-0 h-4 w-6 group-data-[variant=outline]/bubble:-bottom-px group-data-[align=start]/bubble:-left-[7px] group-data-[align=start]/bubble:group-data-[variant=outline]/bubble:-left-[8px] group-data-[align=end]/bubble:-right-[7px] group-data-[align=end]/bubble:group-data-[variant=outline]/bubble:-right-[8px] group-data-[align=end]/bubble:-scale-x-100"
    >
      <path d="M7 0C7 6 4.5 11.5 0.5 16C5.6 15.7 9.4 14 11.8 11.9C14.4 14.2 18.2 15.5 24 15.5V0H7Z" />
      <path
        d="M7.5 0C7.5 6 4.8 11.5 0.8 15.5C5.8 15.3 9.5 13.8 11.8 11.9C14.4 14.2 18.2 15.5 24 15.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="hidden text-border group-data-[variant=outline]/bubble:block"
      />
    </svg>
  );
}

export interface BubbleContentProps extends React.HTMLAttributes<HTMLDivElement> {
  render?:
    | React.ReactElement<React.HTMLAttributes<HTMLElement>>
    | ((props: React.HTMLAttributes<HTMLElement> & { 'data-slot'?: string }) => React.ReactNode);
  children?: React.ReactNode;
}

export function BubbleContent({
  render,
  className,
  children,
  ...props
}: BubbleContentProps) {
  const classes = cn(
    'relative w-fit max-w-full min-w-0 rounded-2xl px-3.5 py-2 text-xs leading-relaxed break-words',
    'group-data-[align=end]/bubble:self-end',
    '[button]:cursor-pointer [button]:text-left [button,a]:min-h-8 [button,a]:[-webkit-tap-highlight-color:transparent]',
    '[button,a]:transition-[background-color,color,opacity,transform] [button,a]:duration-150 [button,a]:ease-[cubic-bezier(0.22,1,0.36,1)]',
    '[button,a]:active:scale-[0.96] [button,a]:outline-none [button,a]:focus-visible:ring-2 [button,a]:focus-visible:ring-ring [button,a]:focus-visible:ring-offset-2 [button,a]:focus-visible:ring-offset-background',
    className
  );

  const content = (
    <>
      <BubbleTail />
      <span className="relative z-[1] block">{children}</span>
    </>
  );

  if (typeof render === 'function') {
    return render({
      ...props,
      'data-slot': 'bubble-content',
      className: classes,
      children: content,
    });
  }

  if (render) {
    return React.cloneElement(render, {
      ...props,
      ...render.props,
      'data-slot': 'bubble-content',
      className: cn(classes, render.props.className),
      children: (
        <>
          <BubbleTail />
          <span className="relative z-[1] block">
            {render.props.children ?? children}
          </span>
        </>
      ),
    } as React.HTMLAttributes<HTMLElement>);
  }

  return (
    <div data-slot="bubble-content" className={classes} {...props}>
      {content}
    </div>
  );
}

export function BubbleReactions({
  side = 'bottom',
  align = 'end',
  className,
  ...props
}: Omit<
  React.ComponentProps<'div'>,
  'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
> & {
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      data-slot="bubble-reactions"
      data-side={side}
      data-align={align}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, y: side === 'top' ? 2 : -2 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.9, transition: { duration: 0.11, ease: EASE_OUT } }
      }
      transition={{ duration: 0.15, ease: EASE_OUT }}
      className={cn(
        'absolute z-10 inline-flex h-[18px] w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-muted px-1.5 text-[11px] leading-none text-foreground ring-[1.5px] ring-[var(--bubble-cutout,var(--card))] has-[button]:p-0',
        side === 'top' ? 'top-0 -translate-y-2/3' : 'bottom-0 translate-y-2/3',
        align === 'start' ? 'left-3' : 'right-3',
        className
      )}
      {...props}
    />
  );
}

export function BubbleMeta({
  className,
  ...props
}: Omit<
  React.ComponentProps<'span'>,
  'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      data-slot="bubble-meta"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: EASE_OUT }}
      className={cn(
        'px-1 text-[10px] leading-none text-muted-foreground group-data-[align=end]/bubble:self-end',
        className
      )}
      {...props}
    />
  );
}

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

const DEMO_TABS = [
  'Variants',
  'With Avatar',
  'Without Avatar',
  'Reactions',
  'Collapsible',
  'Tooltip',
  'Popover',
  'Interactive',
] as const;

type DemoTab = (typeof DEMO_TABS)[number];

export default function MessageBubbleDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [tab, setTab] = React.useState<DemoTab>('Variants');
  const [align, setAlign] = React.useState<'start' | 'end'>('start');
  const [selectedAction, setSelectedAction] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [tooltipOpen, setTooltipOpen] = React.useState(false);
  const [popoverOpen, setPopoverOpen] = React.useState(false);
  const [popoverHovered, setPopoverHovered] = React.useState(false);
  const [reacted, setReacted] = React.useState(false);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const popoverTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const cheers = reacted ? 4 : 3;
  const isPopoverVisible = popoverOpen || popoverHovered;

  const openPopoverHover = () => {
    if (popoverTimerRef.current) clearTimeout(popoverTimerRef.current);
    setPopoverHovered(true);
  };

  const closePopoverHover = () => {
    if (popoverTimerRef.current) clearTimeout(popoverTimerRef.current);
    popoverTimerRef.current = setTimeout(() => setPopoverHovered(false), 120);
  };

  const openTooltipWithDelay = () => {
    if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    tooltipTimerRef.current = setTimeout(() => setTooltipOpen(true), 100);
  };

  const closeTooltip = () => {
    if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    setTooltipOpen(false);
  };

  const isDismissibleOpen = popoverOpen || popoverHovered || tooltipOpen;

  React.useEffect(() => {
    if (!isDismissibleOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
        setPopoverHovered(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPopoverOpen(false);
        setPopoverHovered(false);
        setTooltipOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isDismissibleOpen]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = DEMO_TABS.indexOf(tab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setTab(DEMO_TABS[(idx + 1) % DEMO_TABS.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setTab(DEMO_TABS[(idx - 1 + DEMO_TABS.length) % DEMO_TABS.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setTab(DEMO_TABS[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      setTab(DEMO_TABS[DEMO_TABS.length - 1]);
    }
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-5 p-4">
      <div
        role="tablist"
        aria-label="Bubble examples"
        onKeyDown={handleTabKeyDown}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        {DEMO_TABS.map((item) => {
          const isSelected = tab === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setTab(item)}
              className={cn(
                'relative min-h-8 sm:min-h-7 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-normal [-webkit-tap-highlight-color:transparent]',
                'transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isSelected
                  ? 'text-background'
                  : 'bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={prefersReducedMotion ? undefined : 'bubble-tab-pill'}
                  transition={{ type: 'spring', duration: 0.22, bounce: 0 }}
                  className="absolute inset-0 rounded-full bg-foreground"
                />
              )}
              <span className="relative z-[1]">{item}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.15, ease: EASE_OUT }}
          className="flex min-h-[180px] w-full flex-col justify-center gap-3"
        >
          {tab === 'Variants' && (
            <div className="flex flex-col gap-3">
              <div className="flex justify-center gap-1.5 pb-1">
                {(['start', 'end'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setAlign(dir)}
                    className={cn(
                      'cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      align === dir
                        ? 'bg-foreground/12 text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    align=&quot;{dir}&quot;
                  </button>
                ))}
              </div>
              {(
                [
                  ['default', 'Default — primary sender surface'],
                  ['secondary', 'Secondary — neutral conversation surface'],
                  ['muted', 'Muted — lower-emphasis supporting note'],
                  ['tinted', 'Tinted — soft primary-tinted highlight'],
                  ['outline', 'Outline — crisp bordered surface'],
                  ['destructive', 'Destructive — failed action or warning'],
                  ['ghost', 'Ghost — unframed full-width assistant prose'],
                ] as const
              ).map(([variant, label]) => (
                <Bubble key={variant} align={align} variant={variant}>
                  <BubbleContent>{label}</BubbleContent>
                </Bubble>
              ))}
            </div>
          )}

          {tab === 'With Avatar' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-end gap-2.5">
                <Avatar size="sm" className="mb-0.5 shrink-0">
                  <AvatarImage src={NOTIONIST('Maya')} alt="Maya" />
                  <AvatarFallback>MY</AvatarFallback>
                </Avatar>
                <BubbleGroup className="flex-1">
                  <Bubble align="start" variant="secondary">
                    <BubbleContent>I grouped two messages under one avatar.</BubbleContent>
                  </Bubble>
                  <Bubble align="start" variant="secondary">
                    <BubbleContent>Align stays on each Bubble, not BubbleGroup.</BubbleContent>
                  </Bubble>
                </BubbleGroup>
              </div>
              <div className="flex items-end justify-end gap-2.5">
                <Bubble align="end" variant="default">
                  <BubbleContent>Looks clean and easy to scan.</BubbleContent>
                </Bubble>
                <Avatar size="sm" className="mb-0.5 shrink-0">
                  <AvatarImage src={NOTIONIST('Noah')} alt="Noah" />
                  <AvatarFallback>NH</AvatarFallback>
                </Avatar>
              </div>
            </div>
          )}

          {tab === 'Without Avatar' && (
            <div className="flex flex-col gap-4">
              <BubbleGroup>
                <Bubble align="start" variant="secondary">
                  <BubbleContent>Can you tell me what changed?</BubbleContent>
                </Bubble>
                <Bubble align="start" variant="secondary">
                  <BubbleContent>No avatar needed when space is tight.</BubbleContent>
                </Bubble>
              </BubbleGroup>
              <BubbleGroup>
                <Bubble align="end" variant="default">
                  <BubbleContent>Got it, keeping the thread compact.</BubbleContent>
                </Bubble>
                <Bubble align="end" variant="default">
                  <BubbleContent>Sending the updated diff now.</BubbleContent>
                </Bubble>
              </BubbleGroup>
            </div>
          )}

          {tab === 'Reactions' && (
            <div className="flex w-full flex-col gap-8 rounded-2xl border border-border/60 bg-card p-5 [--bubble-cutout:var(--card)]">
              <Bubble align="start" variant="secondary">
                <BubbleContent>
                  The new empty state shipped behind the flag.
                </BubbleContent>
                <BubbleReactions
                  role="img"
                  aria-label="Reactions: thumbs up, party popper, and 2 more"
                >
                  <span className="inline-flex items-center leading-none">👍</span>
                  <span className="inline-flex items-center leading-none">🎉</span>
                  <span className="inline-flex items-center text-[10px] font-medium leading-none tabular-nums text-muted-foreground">
                    +2
                  </span>
                </BubbleReactions>
              </Bubble>

              <Bubble align="end" variant="default">
                <BubbleContent>
                  Rolling it out to the beta workspaces now.
                </BubbleContent>
                <BubbleReactions align="start">
                  <button
                    type="button"
                    aria-pressed={reacted}
                    aria-label={`React with a party popper, ${cheers} so far`}
                    onClick={() => setReacted((value) => !value)}
                    className="relative inline-flex h-full cursor-pointer items-center justify-center gap-1 rounded-[inherit] px-1.5 text-[11px] leading-none [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] after:absolute after:-inset-1.5 after:content-[''] hover:bg-foreground/10 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-foreground/15"
                  >
                    <span aria-hidden="true" className="inline-flex items-center leading-none">
                      🎉
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={cheers}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: reacted ? 4 : -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: reacted ? -4 : 4 }}
                        transition={{ duration: 0.12, ease: EASE_OUT }}
                        className={cn(
                          'inline-flex items-center text-[10px] font-medium leading-none tabular-nums transition-colors duration-150',
                          reacted ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'
                        )}
                      >
                        {cheers}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </BubbleReactions>
              </Bubble>

              <Bubble align="start" variant="muted">
                <BubbleContent>Docs update is queued for tomorrow.</BubbleContent>
                <BubbleReactions
                  side="top"
                  align="start"
                  role="img"
                  aria-label="Reaction: eyes"
                >
                  <span className="inline-flex items-center leading-none">👀</span>
                </BubbleReactions>
              </Bubble>
            </div>
          )}

          {tab === 'Collapsible' && (
            <Bubble align="start" variant="secondary">
              <BubbleContent>
                <p>
                  The accessibility review found two focus states that were too subtle in dark
                  mode.
                </p>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2 text-muted-foreground">
                        Updated dialog, menu, and drawer triggers to use a 2px ring with offset so
                        keyboard navigation stays clearly visible on all surfaces.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((e) => !e)}
                  className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{expanded ? 'Show less' : 'Show more'}</span>
                  <ChevronDown
                    className={cn(
                      'h-3 w-3 transition-transform duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      expanded && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                </button>
              </BubbleContent>
            </Bubble>
          )}

          {tab === 'Tooltip' && (
            <div className="flex flex-col gap-5 pt-9 pb-2">
              <div
                className="relative inline-flex self-start"
                onMouseEnter={openTooltipWithDelay}
                onMouseLeave={closeTooltip}
              >
                <AnimatePresence>
                  {tooltipOpen && (
                    <motion.div
                      id="bubble-meta-tooltip"
                      role="tooltip"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 3, scale: 0.97, transition: { duration: 0.1, ease: EASE_OUT } }
                      }
                      transition={{ duration: 0.15, ease: EASE_OUT }}
                      style={{ transformOrigin: 'bottom left' }}
                      className="pointer-events-none absolute bottom-full left-2 z-30 mb-1.5 flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-neutral-900 px-2.5 py-1 text-[11px] font-normal tabular-nums text-neutral-300 dark:bg-neutral-800 dark:text-neutral-200"
                    >
                      <span className="font-medium text-white">Claude 3.7</span>
                      <span aria-hidden="true" className="text-neutral-500">
                        ·
                      </span>
                      <span>1.2s</span>
                      <span aria-hidden="true" className="text-neutral-500">
                        ·
                      </span>
                      <span>240 tokens</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Bubble
                  align="start"
                  variant="secondary"
                  tabIndex={0}
                  aria-describedby={tooltipOpen ? 'bubble-meta-tooltip' : undefined}
                  onFocus={() => setTooltipOpen(true)}
                  onBlur={closeTooltip}
                  onClick={() => setTooltipOpen((o) => !o)}
                  className="max-w-full cursor-default focus-visible:rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <BubbleContent>
                    Hover, focus, or tap this reply to inspect model &amp; latency metadata.
                  </BubbleContent>
                </Bubble>
              </div>

              <Bubble align="end" variant="default">
                <BubbleContent>
                  Read &amp; delivered receipts sit below the bubble when needed.
                </BubbleContent>
                <BubbleMeta>Read 10:42 PM</BubbleMeta>
              </Bubble>
            </div>
          )}

          {tab === 'Popover' && (
            <div className="flex w-full flex-col items-start pb-20">
              <div
                ref={popoverRef}
                className="relative flex w-full flex-col items-start"
                onMouseLeave={closePopoverHover}
              >
                <Bubble align="start" variant="destructive">
                  <BubbleContent>Failed to run the build script.</BubbleContent>
                  <BubbleReactions side="bottom" align="end" className="p-0">
                    <button
                      type="button"
                      onMouseEnter={openPopoverHover}
                      onClick={() => setPopoverOpen((o) => !o)}
                      aria-expanded={isPopoverVisible}
                      aria-controls="bubble-error-popover"
                      aria-label="Toggle error details"
                      className="relative inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-rose-600 [-webkit-tap-highlight-color:transparent] transition-transform duration-150 after:absolute after:-inset-1.5 after:content-[''] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                    >
                      <Info className="h-3 w-3 stroke-[2]" aria-hidden="true" />
                    </button>
                  </BubbleReactions>
                </Bubble>

                <AnimatePresence>
                  {isPopoverVisible && (
                    <motion.div
                      id="bubble-error-popover"
                      role="dialog"
                      aria-label="Build error details"
                      onMouseEnter={openPopoverHover}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.11, ease: EASE_OUT } }
                      }
                      transition={{ duration: 0.15, ease: EASE_OUT }}
                      style={{ transformOrigin: 'top left' }}
                      className="absolute top-full left-0 z-30 mt-4 w-56 rounded-xl bg-white p-2.5 text-[11px] text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="font-medium text-neutral-900 dark:text-neutral-100">
                          Command failed
                        </span>
                        <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                          Exit 1
                        </Badge>
                      </div>
                      <p className="leading-snug text-neutral-500 dark:text-neutral-400">
                        Missing{' '}
                        <code className="rounded bg-neutral-100 px-1 py-0.5 text-[10px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                          NEXT_PUBLIC_API_URL
                        </code>{' '}
                        in env.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {tab === 'Interactive' && (
            <div className="flex flex-col gap-3">
              <Bubble align="start" variant="secondary">
                <BubbleContent>
                  Clickable bubbles use the <code className="rounded bg-muted px-1 py-0.5 text-[11px]">render</code> prop as real buttons or links:
                </BubbleContent>
              </Bubble>
              <BubbleGroup className="items-end">
                {(['Show diff', 'Run tests'] as const).map((label) => (
                  <Bubble key={label} align="end" variant="tinted">
                    <BubbleContent
                      render={(props) => (
                        <button
                          {...props}
                          type="button"
                          onClick={() => setSelectedAction(label)}
                        />
                      )}
                    >
                      {label}
                    </BubbleContent>
                  </Bubble>
                ))}
                <Bubble align="end" variant="outline">
                  <BubbleContent
                    render={(props) => (
                      <a
                        {...props}
                        href="#bubble-interactive"
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedAction('Opened docs link');
                        }}
                      />
                    )}
                  >
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>View docs</span>
                      <ArrowUpRight
                        className="h-3 w-3 opacity-70 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/bubble:translate-x-0.5 group-hover/bubble:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </BubbleContent>
                </Bubble>
              </BubbleGroup>
              <div aria-live="polite" className="min-h-6">
                <AnimatePresence mode="wait" initial={false}>
                  {selectedAction && (
                    <motion.div
                      key={selectedAction}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -3, transition: { duration: 0.1, ease: EASE_OUT } }
                      }
                      transition={{ duration: 0.15, ease: EASE_OUT }}
                    >
                      <Bubble align="start" variant="ghost">
                        <BubbleContent className="text-[11px] text-muted-foreground">
                          Triggered: <span className="font-medium text-foreground">{selectedAction}</span>
                        </BubbleContent>
                      </Bubble>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
