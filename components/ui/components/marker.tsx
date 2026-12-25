'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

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
