'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { BadgeCheck, Bookmark, ArrowUpRight, Loader2 } from 'lucide-react';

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

export default function BadgeDemo() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex w-full max-w-lg flex-col items-center justify-center gap-3.5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant="secondary">
          <BadgeCheck data-icon="inline-start" className="stroke-[1.6]" aria-hidden="true" />
          Verified
        </Badge>
        <Badge variant="outline">
          Bookmark
          <Bookmark data-icon="inline-end" className="stroke-[1.6]" aria-hidden="true" />
        </Badge>
        <Badge variant="destructive">
          <Loader2
            data-icon="inline-start"
            className={cn('stroke-[1.7]', !prefersReducedMotion && 'animate-spin')}
            aria-hidden="true"
          />
          Deleting
        </Badge>
        <Badge variant="secondary">
          Generating
          <Loader2
            data-icon="inline-end"
            className={cn('stroke-[1.7]', !prefersReducedMotion && 'animate-spin')}
            aria-hidden="true"
          />
        </Badge>
        <Badge
          variant="default"
          render={
            <a href="#badge-docs" onClick={(e) => e.preventDefault()} className="group">
              Open Link
              <ArrowUpRight
                data-icon="inline-end"
                className="stroke-[1.6] transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                aria-hidden="true"
              />
            </a>
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge className="bg-blue-500/12 text-blue-700 dark:bg-blue-400/18 dark:text-blue-300">
          Blue
        </Badge>
        <Badge className="bg-green-500/12 text-green-700 dark:bg-green-400/18 dark:text-green-300">
          Green
        </Badge>
        <Badge className="bg-sky-500/12 text-sky-700 dark:bg-sky-400/18 dark:text-sky-300">
          Sky
        </Badge>
        <Badge className="bg-purple-500/12 text-purple-700 dark:bg-purple-400/18 dark:text-purple-300">
          Purple
        </Badge>
        <Badge className="bg-red-500/12 text-red-700 dark:bg-red-400/18 dark:text-red-300">
          Red
        </Badge>
      </div>
    </div>
  );
}
