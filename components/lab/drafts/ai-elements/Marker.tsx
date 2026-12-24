'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThinkingOrb } from './ThinkingOrb';

export type MarkerVariant = 'default' | 'border' | 'separator';

export function markerVariants(variant: MarkerVariant = 'default', className?: string) {
  return cn(
    'flex w-full items-center gap-2 text-xs text-muted-foreground',
    variant === 'default' && 'py-0.5',
    variant === 'border' && 'border-b border-border/65 pb-2',
    variant === 'separator' && 'gap-2.5 py-1',
    className
  );
}

export interface MarkerProps extends React.HTMLAttributes<HTMLElement> {
  variant?: MarkerVariant;
  render?:
    | React.ReactElement
    | ((props: React.HTMLAttributes<HTMLElement>) => React.ReactElement);
}

/**
 * Displays an inline status, system note, bordered row, or labeled separator in a conversation.
 * Presentational by default; pass `role="status"` for live progress or `render` for links/buttons.
 */
export function Marker({
  variant = 'default',
  render,
  className,
  children,
  ...props
}: MarkerProps) {
  const rootProps: React.HTMLAttributes<HTMLElement> = {
    ...props,
    className: markerVariants(variant, className),
  };

  if (variant === 'separator') {
    const content = (
      <>
        <span
          className="from-transparent via-border/75 to-border/75 h-px flex-1 bg-gradient-to-r"
          aria-hidden="true"
        />
        {children}
        <span
          className="from-border/75 via-border/75 to-transparent h-px flex-1 bg-gradient-to-r"
          aria-hidden="true"
        />
      </>
    );

    if (typeof render === 'function') {
      return render({ ...rootProps, children: content });
    }
    return <div {...rootProps}>{content}</div>;
  }

  if (typeof render === 'function') {
    return render({ ...rootProps, children });
  }
  if (React.isValidElement(render)) {
    return React.cloneElement(
      render as React.ReactElement<React.HTMLAttributes<HTMLElement>>,
      rootProps,
      children
    );
  }

  return <div {...rootProps}>{children}</div>;
}

export function MarkerIcon({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn('text-muted-foreground/75 inline-flex shrink-0 items-center', className)}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

export function MarkerContent({
  shimmer = false,
  children,
  className,
}: {
  shimmer?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (shimmer && !prefersReducedMotion) {
    return (
      <motion.div
        animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        style={{ backgroundSize: '200% 100%' }}
        className={cn(
          'bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_38%,var(--foreground)_50%,var(--muted-foreground)_62%,var(--muted-foreground)_100%)] bg-clip-text text-transparent forced-colors:text-[CanvasText]',
          className
        )}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={cn('min-w-0', className)}>{children}</div>;
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Default, Border, Separator, Status + Shimmer, Interactive)   */
/* -------------------------------------------------------------------------- */

export default function MarkerDemo() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 p-2 text-xs">
      <div className="space-y-1">
        <span className="text-muted-foreground/80 block text-[10.5px] font-medium">
          variant=&quot;default&quot; · Inline marker
        </span>
        <Marker>
          <MarkerIcon>
            <CheckCircle2 className="h-3.5 w-3.5 stroke-[1.7] text-emerald-600 dark:text-emerald-400" />
          </MarkerIcon>
          <MarkerContent>Explored 4 files</MarkerContent>
        </Marker>
      </div>

      <div className="space-y-1">
        <span className="text-muted-foreground/80 block text-[10.5px] font-medium">
          variant=&quot;border&quot; · Bottom-bordered row
        </span>
        <Marker variant="border">
          <MarkerIcon>
            <FileText className="h-3.5 w-3.5 stroke-[1.6]" />
          </MarkerIcon>
          <MarkerContent>Opened implementation notes</MarkerContent>
        </Marker>
      </div>

      <div className="space-y-1">
        <span className="text-muted-foreground/80 block text-[10.5px] font-medium">
          variant=&quot;separator&quot; · Centered divider label
        </span>
        <Marker variant="separator">
          <MarkerContent className="px-1 text-[11px]">Today</MarkerContent>
        </Marker>
      </div>

      <div className="space-y-1">
        <span className="text-muted-foreground/80 block text-[10.5px] font-medium">
          role=&quot;status&quot; + shimmer · Live progress
        </span>
        <Marker role="status">
          <MarkerIcon>
            <ThinkingOrb state="working" size={14} />
          </MarkerIcon>
          <MarkerContent shimmer>Compacting conversation context</MarkerContent>
        </Marker>
      </div>

      <div className="space-y-1">
        <span className="text-muted-foreground/80 block text-[10.5px] font-medium">
          render prop · Interactive link
        </span>
        <Marker
          render={(props) => (
            <a
              {...props}
              href="https://github.com"
              target="_blank"
              rel="noreferrer noopener"
              className={cn(
                props.className,
                'group/m-link -mx-1.5 inline-flex min-h-8 w-fit cursor-pointer rounded-lg px-1.5 transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.985] sm:min-h-7 dark:hover:bg-foreground/[0.06]'
              )}
            />
          )}
        >
          <MarkerIcon>
            <FileText className="h-3.5 w-3.5 stroke-[1.6]" />
          </MarkerIcon>
          <MarkerContent className="inline-flex items-center gap-1">
            <span>View the pull request</span>
            <span className="sr-only"> (opens in a new tab)</span>
            <ArrowUpRight
              className="text-muted-foreground/70 h-3 w-3 transition-transform duration-150 group-hover/m-link:translate-x-[1.5px] group-hover/m-link:-translate-y-[1.5px]"
              aria-hidden="true"
            />
          </MarkerContent>
        </Marker>
      </div>
    </div>
  );
}
