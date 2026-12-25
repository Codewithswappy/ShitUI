'use client';

import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type AvatarSize = 'sm' | 'default' | 'lg';

const AVATAR_SIZES: Record<AvatarSize, string> = {
  sm: 'size-6 text-[10px]',
  default: 'size-8 text-xs',
  lg: 'size-10 text-sm',
};

const BADGE_SIZES: Record<AvatarSize, string> = {
  sm: 'size-2 [&_svg]:size-1.5',
  default: 'size-2.5 [&_svg]:size-2',
  lg: 'size-3.5 [&_svg]:size-2.5',
};

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  size?: AvatarSize;
}

export function Avatar({
  size = 'default',
  className,
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        'group/avatar relative inline-flex shrink-0 select-none items-center justify-center rounded-full',
        'ring-1 ring-inset ring-border/50',
        'transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
        AVATAR_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

export function AvatarImage({
  className,
  alt = '',
  ...props
}: React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      alt={alt}
      className={cn(
        'aspect-square size-full rounded-full object-cover transition-opacity duration-200',
        className
      )}
      {...props}
    />
  );
}

export function AvatarFallback({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center rounded-full bg-neutral-200 font-normal tracking-tight text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
        className
      )}
      {...props}
    />
  );
}

export function AvatarBadge({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<'span'>,
  'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      data-slot="avatar-badge"
      initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.16, ease: EASE_OUT }}
      className={cn(
        'absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-background',
        'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&_svg]:size-1.5',
        'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&_svg]:size-2',
        'group-data-[size=lg]/avatar:size-3.5 group-data-[size=lg]/avatar:[&_svg]:size-2.5',
        !children && BADGE_SIZES.default,
        className
      )}
      {...props}
    >
      {children}
    </motion.span>
  );
}

export function AvatarGroup({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        'group/avatar-group flex items-center -space-x-2',
        '[&_[data-slot=avatar]]:ring-2 [&_[data-slot=avatar]]:ring-background',
        '[&_[data-slot=avatar]]:transition-transform [&_[data-slot=avatar]]:duration-150 [&_[data-slot=avatar]]:ease-[cubic-bezier(0.22,1,0.36,1)]',
        '[&_[data-slot=avatar]:hover]:z-10 [&_[data-slot=avatar]:hover]:-translate-y-0.5 [&_[data-slot=avatar]:hover]:scale-105',
        className
      )}
      {...props}
    />
  );
}

export function AvatarGroupCount({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        'relative flex size-8 shrink-0 select-none items-center justify-center rounded-full bg-neutral-200 text-xs font-normal tracking-tight text-neutral-800 ring-2 ring-background',
        'dark:bg-neutral-800 dark:text-neutral-200 [&>svg]:size-3.5',
        'group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=lg]/avatar-group:text-sm',
        'group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-[10px]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
