'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'outline'
  | 'ghost'
  | 'link'
  | 'success';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-foreground text-background',
  secondary:
    'bg-foreground/[0.08] text-foreground dark:bg-white/[0.12] dark:text-foreground',
  outline:
    'bg-transparent text-foreground ring-1 ring-inset ring-border/85',
  ghost:
    'bg-transparent text-foreground/75 hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-white/[0.08]',
  link:
    'bg-transparent px-1.5 text-sky-700 underline-offset-4 hover:underline dark:text-sky-400',
  success:
    'bg-emerald-500/14 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  destructive:
    'bg-rose-500/14 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
};

export interface BadgeProps
  extends Omit<
    React.HTMLAttributes<HTMLSpanElement>,
    'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
  > {
  variant?: BadgeVariant;
  /** Optional element to render as (e.g. <a href="..." />) while keeping Badge styling */
  render?: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
}

export function Badge({
  variant = 'default',
  render,
  className,
  children,
  ...props
}: BadgeProps) {
  const prefersReducedMotion = useReducedMotion();
  const isInteractive = Boolean(render || variant === 'link');

  const classes = cn(
    'inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-normal tracking-tight',
    '[&_svg]:pointer-events-none [&_svg]:size-3 [&_svg]:shrink-0',
    '[&_[data-icon=inline-start]]:-ml-0.5 [&_[data-icon=inline-end]]:-mr-0.5',
    'transition-[background-color,color,transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
    isInteractive &&
      'cursor-pointer [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    VARIANT_CLASSES[variant],
    className
  );

  if (render) {
    return React.cloneElement(render, {
      ...props,
      ...render.props,
      className: cn(classes, render.props.className),
      children: render.props.children ?? children,
    });
  }

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.16, ease: EASE_OUT }}
      className={classes}
      {...props}
    >
      {children}
    </motion.span>
  );
}
