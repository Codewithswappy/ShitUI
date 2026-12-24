'use client';

import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Check, LogOut, Plus, Settings, User } from 'lucide-react';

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

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

export default function AvatarDemo() {
  const [size, setSize] = React.useState<AvatarSize>('default');
  const [extraCount, setExtraCount] = React.useState(3);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center gap-5 p-6">
      <div className="flex flex-wrap items-center justify-center gap-5">
        <Avatar size={size}>
          <AvatarImage src={NOTIONIST('Avery')} alt="Avery" />
          <AvatarFallback>AV</AvatarFallback>
        </Avatar>

        <Avatar size={size}>
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>

        <Avatar size={size}>
          <AvatarImage src={NOTIONIST('Maya')} alt="Maya" />
          <AvatarFallback>MY</AvatarFallback>
          <AvatarBadge aria-label="Online" />
        </Avatar>

        <Avatar size={size}>
          <AvatarImage src={NOTIONIST('Noah')} alt="Noah" />
          <AvatarFallback>NH</AvatarFallback>
          <AvatarBadge className="bg-sky-500" aria-label="Verified">
            <Check className="stroke-[2.5]" aria-hidden="true" />
          </AvatarBadge>
        </Avatar>

        <div ref={menuRef} className="relative inline-flex">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open account menu"
            className="cursor-pointer rounded-full [-webkit-tap-highlight-color:transparent] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Avatar size={size}>
              <AvatarImage src={NOTIONIST('Zoe')} alt="Zoe" />
              <AvatarFallback>ZO</AvatarFallback>
              <AvatarBadge aria-label="Online" />
            </Avatar>
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                aria-label="Account actions"
                initial={prefersReducedMotion ? false : { opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE_OUT }}
                style={{ transformOrigin: 'top center' }}
                className="absolute top-full left-1/2 z-30 mt-2 w-40 -translate-x-1/2 rounded-xl border border-border/70 bg-popover p-1 text-popover-foreground shadow-md"
              >
                {[
                  { label: 'Profile', icon: User },
                  { label: 'Settings', icon: Settings },
                  { label: 'Sign out', icon: LogOut },
                ].map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-normal text-foreground transition-colors duration-150 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <AvatarGroup>
          <Avatar size={size}>
            <AvatarImage src={NOTIONIST('Elena')} alt="Elena" />
            <AvatarFallback>EL</AvatarFallback>
          </Avatar>
          <Avatar size={size}>
            <AvatarImage src={NOTIONIST('Kai')} alt="Kai" />
            <AvatarFallback>KA</AvatarFallback>
          </Avatar>
          <Avatar size={size}>
            <AvatarImage src={NOTIONIST('Sora')} alt="Sora" />
            <AvatarFallback>SR</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+{extraCount}</AvatarGroupCount>
        </AvatarGroup>

        <AvatarGroup>
          <Avatar size={size}>
            <AvatarImage src={NOTIONIST('Milo')} alt="Milo" />
            <AvatarFallback>ML</AvatarFallback>
          </Avatar>
          <Avatar size={size}>
            <AvatarImage src={NOTIONIST('Iris')} alt="Iris" />
            <AvatarFallback>IR</AvatarFallback>
          </Avatar>
          <AvatarGroupCount aria-label="Add member">
            <Plus className="stroke-[1.75]" aria-hidden="true" />
          </AvatarGroupCount>
        </AvatarGroup>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(['sm', 'default', 'lg'] as const).map((sz) => (
          <button
            key={sz}
            type="button"
            onClick={() => setSize(sz)}
            className={cn(
              'min-h-8 sm:min-h-7 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-normal [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              size === sz
                ? 'bg-foreground text-background'
                : 'bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {sz}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setExtraCount((c) => c + 1)}
          aria-label="Add member to group"
          className="inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1 rounded-full bg-muted/65 px-2.5 py-1 text-[11px] font-normal text-foreground [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 active:scale-[0.96] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
