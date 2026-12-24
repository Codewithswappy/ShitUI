'use client';

import React, { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const NOTIONIST = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

export type DropdownSelectionMode = 'none' | 'single' | 'multiple';
export type DropdownItemVariant = 'default' | 'destructive';

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  selectionMode: DropdownSelectionMode;
  selectedId: string;
  selectedValues: string[];
  onSelect: (id: string) => void;
  triggerId: string;
  menuId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  menuRef: React.RefObject<HTMLDivElement | null>;
  activeItemId: string | null;
  setActiveItemId: (id: string | null) => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

export function useDropdownMenu() {
  const ctx = useContext(DropdownContext);
  if (!ctx) throw new Error('DropdownMenu parts must be used inside <DropdownMenu>');
  return ctx;
}

export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  selectionMode?: DropdownSelectionMode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  selectedValues?: string[];
  defaultSelectedValues?: string[];
  onSelectedValuesChange?: (values: string[]) => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * Accessible, compact dropdown menu root supporting action, single-select (radio),
 * and multi-select (checkbox) modes with portal rendering and smart edge collision.
 */
export function DropdownMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  selectionMode = 'none',
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  selectedValues: controlledSelectedValues,
  defaultSelectedValues = [],
  onSelectedValuesChange,
  children,
  className,
}: DropdownMenuProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalSelectedValues, setInternalSelectedValues] =
    useState<string[]>(defaultSelectedValues);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const open = controlledOpen ?? internalOpen;
  const selectedId = controlledValue ?? internalValue;
  const selectedValues = controlledSelectedValues ?? internalSelectedValues;

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next);
      onOpenChange?.(next);
      if (!next) setActiveItemId(null);
    },
    [controlledOpen, onOpenChange]
  );

  const onSelect = (id: string) => {
    if (selectionMode === 'single') {
      if (controlledValue === undefined) setInternalValue(id);
      onValueChange?.(id);
      setOpen(false);
      triggerRef.current?.focus();
    } else if (selectionMode === 'multiple') {
      const next = selectedValues.includes(id)
        ? selectedValues.filter((v) => v !== id)
        : [...selectedValues, id];
      if (controlledSelectedValues === undefined) setInternalSelectedValues(next);
      onSelectedValuesChange?.(next);
    } else {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      const inRoot = rootRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inRoot && !inMenu) {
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
    <DropdownContext.Provider
      value={{
        open,
        setOpen,
        selectionMode,
        selectedId,
        selectedValues,
        onSelect,
        triggerId: `${baseId}-trigger`,
        menuId: `${baseId}-menu`,
        triggerRef,
        menuRef,
        activeItemId,
        setActiveItemId,
      }}
    >
      <div ref={rootRef} className={cn('relative inline-flex', className)}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuTrigger({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, setOpen, triggerId, menuId, triggerRef } = useDropdownMenu();

  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onClick={(e) => {
        props.onClick?.(e);
        setOpen(!open);
      }}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
          e.preventDefault();
          setOpen(true);
        }
      }}
      className={cn(
        '[-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface DropdownMenuContentProps {
  children: React.ReactNode;
  align?: 'start' | 'end';
  side?: 'top' | 'bottom';
  className?: string;
}

/**
 * Portaled, sharp-cornered menu surface with automatic viewport collision flipping,
 * clip-path reveal motion, arrow-key navigation, and first-letter typeahead.
 */
export function DropdownMenuContent({
  children,
  align = 'start',
  side = 'bottom',
  className,
}: DropdownMenuContentProps) {
  const { open, triggerId, menuId, setOpen, triggerRef, menuRef } = useDropdownMenu();
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    resolvedSide: 'top' | 'bottom';
    resolvedAlign: 'start' | 'end';
    ready: boolean;
  }>({
    top: 0,
    left: 0,
    resolvedSide: side,
    resolvedAlign: align,
    ready: false,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const menuEl = menuRef.current;
    if (!triggerEl || !menuEl) return;

    const t = triggerEl.getBoundingClientRect();
    const m = menuEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const pad = 8;

    let resolvedSide: 'top' | 'bottom' = side;
    if (side === 'bottom' && t.bottom + gap + m.height > vh - pad && t.top - gap - m.height >= pad) {
      resolvedSide = 'top';
    } else if (side === 'top' && t.top - gap - m.height < pad && t.bottom + gap + m.height <= vh - pad) {
      resolvedSide = 'bottom';
    }

    const top =
      resolvedSide === 'bottom'
        ? Math.min(t.bottom + gap, vh - m.height - pad)
        : Math.max(pad, t.top - gap - m.height);

    let resolvedAlign: 'start' | 'end' = align;
    let left = align === 'start' ? t.left : t.right - m.width;

    if (align === 'start' && t.left + m.width > vw - pad && t.right - m.width >= pad) {
      resolvedAlign = 'end';
      left = t.right - m.width;
    } else if (align === 'end' && t.right - m.width < pad && t.left + m.width <= vw - pad) {
      resolvedAlign = 'start';
      left = t.left;
    }

    left = Math.max(pad, Math.min(left, vw - m.width - pad));

    setPos({ top, left, resolvedSide, resolvedAlign, ready: true });
  }, [align, side, triggerRef, menuRef]);

  useLayoutEffect(() => {
    if (!open) {
      setPos((prev) => ({ ...prev, ready: false }));
      return;
    }
    updatePosition();
    const onUpdate = () => updatePosition();
    window.addEventListener('resize', onUpdate);
    window.addEventListener('scroll', onUpdate, true);
    return () => {
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const container = menuRef.current;
      if (!container) return;
      const checked = container.querySelector<HTMLButtonElement>(
        ':scope > [aria-checked="true"]:not(:disabled), :scope [role="group"] > [aria-checked="true"]:not(:disabled)'
      );
      const first = container.querySelector<HTMLButtonElement>(
        '[role^="menuitem"]:not(:disabled)'
      );
      (checked ?? first)?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open, menuRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const container = menuRef.current;
    if (!container) return;
    const allItems = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)')
    );
    const items = allItems.filter((el) => el.closest('[role="menu"]') === container);
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const char = e.key.toLowerCase();
      const start = currentIndex >= 0 ? currentIndex + 1 : 0;
      const ordered = [...items.slice(start), ...items.slice(0, start)];
      const match = ordered.find((btn) =>
        btn.textContent?.trim().toLowerCase().startsWith(char)
      );
      if (match) {
        e.preventDefault();
        match.focus();
      }
    }
  };

  if (!mounted) return null;

  const isTop = pos.resolvedSide === 'top';
  const enterClip = isTop
    ? 'inset(14% 0% 0% 0% round 6px)'
    : 'inset(0% 0% 14% 0% round 6px)';

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          onKeyDown={handleKeyDown}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: isTop ? 6 : -6,
                  scale: 0.95,
                }
          }
          animate={{
            opacity: pos.ready ? 1 : 0,
            y: 0,
            scale: 1,
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: isTop ? 3 : -3,
                  scale: 0.97,
                  transition: { duration: 0.11, ease: EASE_OUT },
                }
          }
          transition={{ duration: 0.17, ease: EASE_OUT }}
          style={{
            position: 'fixed',
            top: pos.top,
            left: pos.left,
            zIndex: 9999,
            transformOrigin: `${isTop ? 'bottom' : 'top'} ${
              pos.resolvedAlign === 'end' ? 'right' : 'left'
            }`,
          }}
          className={cn(
            'min-w-[10.5rem] w-max max-w-[16rem] rounded-md border-[0.5px] border-border/80 bg-popover/95 p-1 shadow-[0_1px_1px_rgba(0,0,0,0.04),0_3px_8px_-2px_rgba(0,0,0,0.07),0_0_0_0.5px_rgba(0,0,0,0.06)] backdrop-blur-md dark:shadow-[0_1px_2px_rgba(0,0,0,0.28),0_6px_14px_-3px_rgba(0,0,0,0.45),0_0_0_0.5px_rgba(255,255,255,0.08)]',
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function DropdownMenuGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="group" className={cn('py-0.5', className)}>
      {children}
    </div>
  );
}

export function DropdownMenuLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'px-2 pt-1 pb-0.5 text-[10px] font-medium tracking-tight text-muted-foreground',
        className
      )}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cn('-mx-1 my-1 h-px bg-border/60', className)} />;
}

export function DropdownMenuShortcut({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        'ml-auto font-sans text-[10px] tracking-wider text-muted-foreground',
        className
      )}
    >
      {children}
    </kbd>
  );
}

export interface DropdownMenuItemProps {
  id?: string;
  children: React.ReactNode;
  description?: string;
  trailing?: React.ReactNode;
  variant?: DropdownItemVariant;
  disabled?: boolean;
  onSelect?: () => void;
  className?: string;
}

/**
 * Sharp-cornered menu item with hover/focus highlight pill, press scale,
 * destructive variant, and single/multiple selection indicators.
 */
export function DropdownMenuItem({
  id,
  children,
  description,
  trailing,
  variant = 'default',
  disabled = false,
  onSelect: itemOnSelect,
  className,
}: DropdownMenuItemProps) {
  const {
    selectionMode,
    selectedId,
    selectedValues,
    onSelect,
    menuId,
    activeItemId,
    setActiveItemId,
  } = useDropdownMenu();
  const prefersReducedMotion = useReducedMotion();
  const fallbackId = useId();
  const itemKey = id ?? fallbackId;

  const isSingle = selectionMode === 'single';
  const isMultiple = selectionMode === 'multiple';
  const isCheckable = isSingle || isMultiple;
  const selected =
    id !== undefined &&
    (isSingle ? selectedId === id : isMultiple ? selectedValues.includes(id) : false);
  const isHighlighted = activeItemId === itemKey;
  const isDestructive = variant === 'destructive';

  const handleClick = () => {
    if (disabled) return;
    itemOnSelect?.();
    if (id !== undefined) onSelect(id);
    else onSelect(itemKey);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      role={isSingle ? 'menuitemradio' : isMultiple ? 'menuitemcheckbox' : 'menuitem'}
      aria-checked={isCheckable ? selected : undefined}
      onMouseEnter={() => !disabled && setActiveItemId(itemKey)}
      onMouseLeave={() => activeItemId === itemKey && setActiveItemId(null)}
      onFocus={() => !disabled && setActiveItemId(itemKey)}
      onClick={handleClick}
      className={cn(
        'relative flex min-h-7 [@media(pointer:coarse)]:min-h-9 w-full cursor-pointer select-none items-center justify-between gap-2 rounded-[4px] px-2 py-1 text-left text-xs leading-[1.35] transition-[color,transform] duration-120 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] active:scale-[0.98] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100',
        isDestructive
          ? 'text-rose-600 dark:text-rose-400'
          : selected
            ? 'text-foreground'
            : 'text-foreground/85',
        className
      )}
    >
      {isHighlighted && !disabled && (
        <motion.span
          layoutId={`dropdown-active-bg-${menuId}`}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', duration: 0.2, bounce: 0 }
          }
          className={cn(
            'absolute inset-0 -z-10 rounded-[4px]',
            isDestructive ? 'bg-rose-500/10' : 'bg-muted/85'
          )}
          aria-hidden="true"
        />
      )}

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2 truncate">{children}</span>
        {description && (
          <span className="truncate text-[10px] leading-snug text-muted-foreground">
            {description}
          </span>
        )}
      </span>

      <span className="flex shrink-0 items-center gap-1.5">
        {trailing}
        {isCheckable && (
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
            <AnimatePresence initial={false}>
              {selected && (
                <motion.span
                  key="check"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.35, filter: 'blur(2px)' }
                  }
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.35, filter: 'blur(2px)' }
                  }
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                  className="inline-flex"
                >
                  {isSingle ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  ) : (
                    <Check className="h-3.5 w-3.5 stroke-[2.1] text-primary" />
                  )}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        )}
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Submenu Primitives                                                         */
/* -------------------------------------------------------------------------- */

interface SubmenuContextValue {
  subOpen: boolean;
  setSubOpen: (open: boolean) => void;
  subId: string;
  subTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

const SubmenuContext = createContext<SubmenuContextValue | null>(null);

export function DropdownMenuSub({ children }: { children: React.ReactNode }) {
  const [subOpen, setSubOpen] = useState(false);
  const subId = useId();
  const subTriggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openNow = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setSubOpen(true);
  };

  const closeSoon = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setSubOpen(false), 120);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  return (
    <SubmenuContext.Provider value={{ subOpen, setSubOpen, subId, subTriggerRef }}>
      <div className="relative" onMouseEnter={openNow} onMouseLeave={closeSoon}>
        {children}
      </div>
    </SubmenuContext.Provider>
  );
}

export function DropdownMenuSubTrigger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const sub = useContext(SubmenuContext);
  const { menuId, activeItemId, setActiveItemId } = useDropdownMenu();
  const prefersReducedMotion = useReducedMotion();
  const key = useId();
  if (!sub) throw new Error('DropdownMenuSubTrigger must be used inside <DropdownMenuSub>');

  const isHighlighted = activeItemId === key || sub.subOpen;

  return (
    <button
      ref={sub.subTriggerRef}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={sub.subOpen}
      aria-controls={sub.subOpen ? sub.subId : undefined}
      onMouseEnter={() => setActiveItemId(key)}
      onFocus={() => setActiveItemId(key)}
      onClick={() => sub.setSubOpen(!sub.subOpen)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          sub.setSubOpen(true);
        }
      }}
      className={cn(
        'relative flex min-h-7 [@media(pointer:coarse)]:min-h-9 w-full cursor-pointer select-none items-center justify-between gap-2 rounded-[4px] px-2 py-1 text-left text-xs leading-[1.35] text-foreground/85 transition-[color,transform] duration-120 [-webkit-tap-highlight-color:transparent] active:scale-[0.98] focus-visible:outline-none',
        sub.subOpen && 'text-foreground',
        className
      )}
    >
      {isHighlighted && (
        <motion.span
          layoutId={`dropdown-active-bg-${menuId}`}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', duration: 0.2, bounce: 0 }
          }
          className="absolute inset-0 -z-10 rounded-[4px] bg-muted/85"
          aria-hidden="true"
        />
      )}
      <span className="flex min-w-0 items-center gap-2 truncate">{children}</span>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

export function DropdownMenuSubContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const sub = useContext(SubmenuContext);
  const prefersReducedMotion = useReducedMotion();
  const subMenuRef = useRef<HTMLDivElement>(null);
  const [subSide, setSubSide] = useState<'right' | 'left'>('right');
  const [offsetY, setOffsetY] = useState(0);

  if (!sub) throw new Error('DropdownMenuSubContent must be used inside <DropdownMenuSub>');

  useLayoutEffect(() => {
    if (!sub.subOpen) {
      setOffsetY(0);
      return;
    }
    const triggerEl = sub.subTriggerRef.current;
    const subEl = subMenuRef.current;
    if (!triggerEl || !subEl) return;

    const t = triggerEl.getBoundingClientRect();
    const s = subEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;

    const nextSide =
      t.right + 4 + s.width > vw - pad && t.left - 4 - s.width >= pad ? 'left' : 'right';
    setSubSide(nextSide);

    if (t.top + s.height > vh - pad) {
      setOffsetY(Math.max(pad - t.top, vh - pad - (t.top + s.height)));
    } else {
      setOffsetY(0);
    }
  }, [sub.subOpen, sub.subTriggerRef]);

  useEffect(() => {
    if (!sub.subOpen) return;
    const raf = requestAnimationFrame(() => {
      const first = subMenuRef.current?.querySelector<HTMLButtonElement>(
        '[role^="menuitem"]:not(:disabled)'
      );
      first?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [sub.subOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const container = subMenuRef.current;
    if (!container) return;
    const items = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)')
    );
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'Escape') {
      e.preventDefault();
      sub.setSubOpen(false);
      sub.subTriggerRef.current?.focus();
    }
  };

  const enterClip =
    subSide === 'right'
      ? 'inset(0% 18% 0% 0% round 6px)'
      : 'inset(0% 0% 0% 18% round 6px)';

  return (
    <AnimatePresence>
      {sub.subOpen && (
        <motion.div
          ref={subMenuRef}
          id={sub.subId}
          role="menu"
          onKeyDown={handleKeyDown}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  x: subSide === 'right' ? -6 : 6,
                  scale: 0.95,
                  clipPath: enterClip,
                }
          }
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 6px)',
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  x: subSide === 'right' ? -3 : 3,
                  scale: 0.97,
                  clipPath: enterClip,
                  transition: { duration: 0.1, ease: EASE_OUT },
                }
          }
          transition={{ duration: 0.16, ease: EASE_OUT }}
          style={{
            top: offsetY,
            transformOrigin: `top ${subSide === 'right' ? 'left' : 'right'}`,
          }}
          className={cn(
            'absolute z-50 max-h-60 min-w-[9.5rem] w-max max-w-[14rem] overflow-y-auto rounded-md border-[0.5px] border-border/80 bg-popover/95 p-1 shadow-[0_1px_1px_rgba(0,0,0,0.04),0_3px_8px_-2px_rgba(0,0,0,0.07),0_0_0_0.5px_rgba(0,0,0,0.06)] backdrop-blur-md dark:shadow-[0_1px_2px_rgba(0,0,0,0.28),0_6px_14px_-3px_rgba(0,0,0,0.45),0_0_0_0.5px_rgba(255,255,255,0.08)]',
            subSide === 'right' ? 'left-full ml-1' : 'right-full mr-1',
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
