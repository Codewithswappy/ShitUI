'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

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
        'absolute z-10 inline-flex h-[18px] w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-muted px-1.5 text-[11px] leading-none text-foreground ring-[0.5px] ring-[var(--bubble-cutout,var(--card))] has-[button]:p-0',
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
