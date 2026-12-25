'use client';

import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ChevronDown, Search, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  useDropdownMenu,
  type DropdownMenuContentProps,
  type DropdownMenuItemProps,
  type DropdownMenuProps,
} from './DropdownMenu';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type ProviderId = 'auto' | 'openai' | 'anthropic' | 'google';
export type EffortLevel = 'low' | 'medium' | 'high';
export type ModelTriggerVariant = 'outline' | 'secondary' | 'tinted' | 'ghost';
export type ModelTriggerSize = 'sm' | 'default';
export type ModelTriggerShape = 'pill' | 'rounded';

export interface ModelOption {
  id: string;
  name: string;
  shortName?: string;
  provider: ProviderId;
  description?: string;
  tag?: string;
  shortcut?: string;
  disabled?: boolean;
}

export const DEFAULT_MODELS: ModelOption[] = [
  { id: 'gpt-5', name: 'GPT-5', shortName: 'GPT-5', provider: 'openai', tag: '400K', shortcut: '1' },
  { id: 'gpt-5-mini', name: 'GPT-5 mini', shortName: '5 mini', provider: 'openai', tag: 'Fast', shortcut: '2' },
  { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5', shortName: 'Sonnet 4.5', provider: 'anthropic', tag: 'Coding', shortcut: '3' },
  { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', shortName: 'Haiku 4.5', provider: 'anthropic', tag: 'Fast', shortcut: '4' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', shortName: '2.5 Pro', provider: 'google', tag: '1M', shortcut: '5' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', shortName: '2.5 Flash', provider: 'google', tag: 'Fast', shortcut: '6' },
];

function useIsMac() {
  const [isMac, setIsMac] = useState(false);
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
  }, []);
  return isMac;
}

export const EFFORT_OPTIONS: { id: EffortLevel; label: string; description: string }[] = [
  { id: 'low', label: 'Low', description: 'Quick answers, minimal thinking' },
  { id: 'medium', label: 'Medium', description: 'Balanced speed and depth' },
  { id: 'high', label: 'High', description: 'Thorough multi-step reasoning' },
];

/**
 * Authentic inline SVG brand marks for OpenAI, Anthropic, and Google Gemini (plus Auto routing).
 */
export function ModelSelectorLogo({
  provider,
  className,
}: {
  provider: ProviderId;
  className?: string;
}) {
  if (provider === 'auto') {
    return <Sparkles className={cn('h-3.5 w-3.5 shrink-0 text-primary', className)} aria-hidden="true" />;
  }
  if (provider === 'openai') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn('h-3.5 w-3.5 shrink-0', className)} aria-hidden="true">
        <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.06v5.58a4.5 4.5 0 0 1-4.5 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .79 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06l-4.84 2.79a4.5 4.5 0 0 1-6.14-1.64ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.85-5.84-3.38 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.5 4.5 0 0 1-.69 8.1v-5.67a.79.79 0 0 0-.39-.68Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.06a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.45a.79.79 0 0 0-.39.68v6.73Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
      </svg>
    );
  }
  if (provider === 'anthropic') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn('h-3.5 w-3.5 shrink-0', className)} aria-hidden="true">
        <path d="M17.3 3.5h-3.2L19.6 20.5h3.2L17.3 3.5ZM6.7 3.5 1.2 20.5h3.3l1.1-3.5h5.7l1.1 3.5h3.3L10.2 3.5H6.7Zm-.1 10.6 1.9-6.1 1.9 6.1H6.6Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn('h-3.5 w-3.5 shrink-0 text-[#4285F4]', className)} aria-hidden="true">
      <path d="M12 2c.7 5.1 4.9 9.3 10 10-5.1.7-9.3 4.9-10 10-.7-5.1-4.9-9.3-10-10 5.1-.7 9.3-4.9 10-10Z" />
    </svg>
  );
}

/**
 * 3-bar visual indicator for reasoning effort level (Low = 1 bar, Medium = 2, High = 3).
 */
export function EffortLevelIcon({
  level,
  className,
}: {
  level: EffortLevel;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const activeBars = level === 'low' ? 1 : level === 'medium' ? 2 : 3;
  return (
    <span
      className={cn('inline-flex h-3 items-end gap-[2px]', className)}
      aria-hidden="true"
    >
      {[1, 2, 3].map((bar) => {
        const active = bar <= activeBars;
        return (
          <motion.span
            key={bar}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scaleY: active ? 1 : 0.78,
                    opacity: active ? 1 : 0.35,
                  }
            }
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{ transformOrigin: 'bottom' }}
            className={cn(
              'w-[2px] rounded-full transition-colors duration-150',
              bar === 1 ? 'h-1.5' : bar === 2 ? 'h-2' : 'h-3',
              active ? 'bg-foreground/85' : 'bg-muted-foreground/50'
            )}
          />
        );
      })}
    </span>
  );
}

export function ModelSelectorLogoGroup({
  providers,
  className,
}: {
  providers: ProviderId[];
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center -space-x-1', className)} aria-hidden="true">
      {providers.map((p, idx) => (
        <span
          key={p}
          style={{ zIndex: providers.length - idx }}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-background ring-1 ring-border/70"
        >
          <ModelSelectorLogo provider={p} className="h-2.5 w-2.5" />
        </span>
      ))}
    </span>
  );
}

export function ModelSelectorName({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn('truncate font-normal leading-[1.35]', className)}>{children}</span>;
}

export function ModelSelector(props: Omit<DropdownMenuProps, 'selectionMode'>) {
  return <DropdownMenu selectionMode="single" {...props} />;
}

const TRIGGER_VARIANTS: Record<ModelTriggerVariant, string> = {
  outline:
    'border-[0.5px] border-border/80 bg-background text-foreground/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] hover:border-border hover:bg-muted/65 hover:text-foreground dark:bg-card/80 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] dark:hover:bg-muted/55',
  secondary:
    'border-[0.5px] border-transparent bg-foreground/[0.06] text-foreground/90 hover:bg-foreground/[0.1] hover:text-foreground dark:bg-foreground/[0.08] dark:hover:bg-foreground/[0.14]',
  tinted:
    'border-[0.5px] border-primary/20 bg-primary/[0.08] text-primary hover:border-primary/30 hover:bg-primary/[0.13] dark:bg-primary/[0.14] dark:hover:bg-primary/[0.2]',
  ghost:
    'border-[0.5px] border-transparent bg-transparent text-foreground/80 hover:bg-foreground/[0.055] hover:text-foreground',
};

const TRIGGER_SIZES: Record<ModelTriggerSize, string> = {
  sm: 'min-h-7 sm:min-h-6 [@media(pointer:coarse)]:min-h-8 px-2 py-0.5 text-[11px]',
  default: 'min-h-8 sm:min-h-7 [@media(pointer:coarse)]:min-h-9 px-2.5 py-1 text-xs',
};

export interface ModelSelectorTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ModelTriggerVariant;
  size?: ModelTriggerSize;
  shape?: ModelTriggerShape;
}

export function ModelSelectorTrigger({
  children,
  variant = 'outline',
  size = 'default',
  shape = 'pill',
  className,
  ...props
}: ModelSelectorTriggerProps) {
  const { open } = useDropdownMenu();

  return (
    <DropdownMenuTrigger
      className={cn(
        'group inline-flex cursor-pointer select-none items-center gap-1.5 font-normal transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96]',
        shape === 'rounded' ? 'rounded-md' : 'rounded-full',
        TRIGGER_VARIANTS[variant],
        TRIGGER_SIZES[size],
        open && 'bg-muted/75 text-foreground',
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown
        className={cn(
          'h-3 w-3 shrink-0 stroke-[1.7] text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open && 'rotate-180 text-foreground'
        )}
        aria-hidden="true"
      />
    </DropdownMenuTrigger>
  );
}

export function ModelSelectorContent(props: DropdownMenuContentProps) {
  return <DropdownMenuContent {...props} />;
}

export const ModelSelectorGroup = DropdownMenuGroup;
export const ModelSelectorLabel = DropdownMenuLabel;
export const ModelSelectorSeparator = DropdownMenuSeparator;
export const ModelSelectorShortcut = DropdownMenuShortcut;

export interface ModelSelectorItemProps extends DropdownMenuItemProps {
  tag?: string;
  shortcut?: string;
}

export function ModelSelectorItem({
  tag,
  shortcut,
  trailing,
  ...props
}: ModelSelectorItemProps) {
  return (
    <DropdownMenuItem
      trailing={
        trailing ?? (
          <>
            {tag && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
                {tag}
              </span>
            )}
            {shortcut && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
          </>
        )
      }
      {...props}
    />
  );
}

/**
 * Compact segmented effort switcher using shared layoutId pill animation.
 */
export function EffortSegmentedControl({
  value,
  onValueChange,
  size = 'sm',
  shape = 'pill',
  className,
}: {
  value: EffortLevel;
  onValueChange: (effort: EffortLevel) => void;
  size?: ModelTriggerSize;
  shape?: ModelTriggerShape;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const groupId = useId();

  return (
    <div
      role="radiogroup"
      aria-label="Reasoning effort"
      onKeyDown={(e) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        const idx = EFFORT_OPTIONS.findIndex((o) => o.id === value);
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        const next = EFFORT_OPTIONS[(idx + dir + EFFORT_OPTIONS.length) % EFFORT_OPTIONS.length];
        onValueChange(next.id);
        const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
        buttons[(idx + dir + EFFORT_OPTIONS.length) % EFFORT_OPTIONS.length]?.focus();
      }}
      className={cn(
        'inline-flex items-center border-[0.5px] border-border/75 bg-muted/50 p-0.5',
        shape === 'rounded' ? 'rounded-md' : 'rounded-full',
        className
      )}
    >
      {EFFORT_OPTIONS.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onValueChange(opt.id)}
            className={cn(
              'relative z-10 inline-flex cursor-pointer select-none items-center gap-1.5 font-normal transition-colors duration-150 [-webkit-tap-highlight-color:transparent] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              shape === 'rounded' ? 'rounded-[4px]' : 'rounded-full',
              size === 'sm'
                ? 'min-h-6 [@media(pointer:coarse)]:min-h-7 px-2 text-[11px]'
                : 'min-h-7 [@media(pointer:coarse)]:min-h-8 px-2.5 text-xs',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {active && (
              <motion.span
                layoutId={`effort-pill-${groupId}`}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', duration: 0.25, bounce: 0 }
                }
                className={cn(
                  'absolute inset-0 -z-10 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-none',
                  shape === 'rounded' ? 'rounded-[4px]' : 'rounded-full'
                )}
                aria-hidden="true"
              />
            )}
            <EffortLevelIcon level={opt.id} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface ModelEffortBarProps {
  models?: ModelOption[];
  modelId?: string;
  effort?: EffortLevel;
  onModelChange?: (id: string) => void;
  onEffortChange?: (effort: EffortLevel) => void;
  variant?: ModelTriggerVariant;
  size?: ModelTriggerSize;
  shape?: ModelTriggerShape;
  effortMode?: 'menu' | 'segmented' | 'submenu';
  /**
   * 'grouped': flat provider sections (best for <= 10 models)
   * 'submenus': provider rows opening scrollable submenus (best for 20-100+ models)
   */
  catalogLayout?: 'grouped' | 'submenus';
  /**
   * Adds a compact search input inside the model menu to filter large model lists.
   */
  searchable?: boolean;
  showLogoGroup?: boolean;
  showShortcuts?: boolean;
  menuSide?: 'top' | 'bottom';
  className?: string;
}

/**
 * Two-menu bar (or unified menu + effort submenu) for picking the AI model and reasoning effort.
 */
export function ModelEffortBar({
  models = DEFAULT_MODELS,
  modelId: controlledModel,
  effort: controlledEffort,
  onModelChange,
  onEffortChange,
  variant = 'outline',
  size = 'default',
  shape = 'pill',
  effortMode = 'menu',
  catalogLayout = 'grouped',
  searchable = false,
  showLogoGroup = false,
  showShortcuts = false,
  menuSide = 'bottom',
  className,
}: ModelEffortBarProps) {
  const [internalModel, setInternalModel] = useState(models[0].id);
  const [internalEffort, setInternalEffort] = useState<EffortLevel>('medium');
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [effortMenuOpen, setEffortMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const isMac = useIsMac();
  const prefersReducedMotion = useReducedMotion();

  const activeModelId = controlledModel ?? internalModel;
  const activeEffort = controlledEffort ?? internalEffort;

  const activeModel = models.find((m) => m.id === activeModelId) ?? models[0];
  const activeEffortObj =
    EFFORT_OPTIONS.find((e) => e.id === activeEffort) ?? EFFORT_OPTIONS[1];

  const handleModel = (id: string) => {
    if (controlledModel === undefined) setInternalModel(id);
    onModelChange?.(id);
  };

  const handleEffort = (next: string) => {
    const level = next as EffortLevel;
    if (controlledEffort === undefined) setInternalEffort(level);
    onEffortChange?.(level);
  };

  // Browser-safe keyboard shortcuts:
  // - Alt+M toggles model menu (avoids Chrome Cmd/Ctrl+1..9 tab-switch conflicts)
  // - Alt+E cycles/toggles effort
  // - 1..9 inside open model menu picks the corresponding model without modifiers
  useEffect(() => {
    if (!showShortcuts) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyM') {
        e.preventDefault();
        setEffortMenuOpen(false);
        setModelMenuOpen((v) => !v);
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyE') {
        e.preventDefault();
        setModelMenuOpen(false);
        if (effortMode === 'menu') {
          setEffortMenuOpen((v) => !v);
        } else {
          const idx = EFFORT_OPTIONS.findIndex((o) => o.id === activeEffort);
          const next = EFFORT_OPTIONS[(idx + 1) % EFFORT_OPTIONS.length];
          handleEffort(next.id);
        }
        return;
      }
      if (modelMenuOpen && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) {
        const picked = models.find((m) => m.shortcut === e.key && !m.disabled);
        if (picked) {
          e.preventDefault();
          handleModel(picked.id);
          setModelMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showShortcuts, modelMenuOpen, effortMode, activeEffort, models]);

  const groups: { provider: ProviderId; label: string }[] = [
    { provider: 'auto', label: 'Smart Routing' },
    { provider: 'openai', label: 'OpenAI' },
    { provider: 'anthropic', label: 'Anthropic' },
    { provider: 'google', label: 'Google' },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const visibleModels = normalizedQuery
    ? models.filter(
        (m) =>
          m.name.toLowerCase().includes(normalizedQuery) ||
          m.provider.toLowerCase().includes(normalizedQuery) ||
          m.tag?.toLowerCase().includes(normalizedQuery)
      )
    : models;

  const renderedGroups = groups.filter((g) => visibleModels.some((m) => m.provider === g.provider));
  const modLabel = isMac ? '⌥' : 'Alt+';

  return (
    <div className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
      <ModelSelector
        value={activeModelId}
        onValueChange={handleModel}
        open={modelMenuOpen}
        onOpenChange={(next) => {
          setModelMenuOpen(next);
          if (!next) setQuery('');
        }}
      >
        <ModelSelectorTrigger
          variant={variant}
          size={size}
          shape={shape}
          aria-label={`Model: ${activeModel.name}`}
          aria-keyshortcuts={showShortcuts ? 'Alt+M' : undefined}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={activeModel.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 4, filter: 'blur(2px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -4, filter: 'blur(2px)' }
              }
              transition={{ duration: 0.15, ease: EASE_OUT }}
              className="inline-flex min-w-0 items-center gap-1.5"
            >
              <span className="inline-flex shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
                {showLogoGroup ? (
                  <ModelSelectorLogoGroup providers={['openai', 'anthropic', 'google']} />
                ) : (
                  <ModelSelectorLogo provider={activeModel.provider} />
                )}
              </span>
              <ModelSelectorName>
                {size === 'sm' ? (activeModel.shortName ?? activeModel.name) : activeModel.name}
              </ModelSelectorName>
            </motion.span>
          </AnimatePresence>
          {showShortcuts && (
            <kbd className="hidden sm:inline-block rounded bg-muted px-1 py-0.2 text-[9px] text-muted-foreground">
              {modLabel}M
            </kbd>
          )}
          {effortMode === 'submenu' && (
            <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
              <span>·</span>
              <EffortLevelIcon level={activeEffort} />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={activeEffort}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                >
                  {activeEffortObj.label}
                </motion.span>
              </AnimatePresence>
            </span>
          )}
        </ModelSelectorTrigger>

        <ModelSelectorContent side={menuSide}>
          {searchable && (
            <div className="mb-1 flex items-center gap-1.5 rounded-[4px] border-[0.5px] border-border/75 bg-muted/40 px-2 py-1 transition-[border-color,background-color] duration-150 focus-within:border-border focus-within:bg-muted/65">
              <Search className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'Escape') return;
                  e.stopPropagation();
                }}
                aria-label="Filter models"
                placeholder="Search models..."
                className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <AnimatePresence initial={false}>
                {query.length > 0 && (
                  <motion.button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery('')}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.12, ease: EASE_OUT }}
                    className="inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-2.5 w-2.5" aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          )}

          {renderedGroups.length === 0 ? (
            <motion.p
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="px-2 py-3 text-center text-[11px] text-muted-foreground"
            >
              No models match &ldquo;{query}&rdquo;
            </motion.p>
          ) : catalogLayout === 'submenus' && !normalizedQuery ? (
            <>
              <ModelSelectorLabel>Providers ({models.length})</ModelSelectorLabel>
              {renderedGroups.map((g) => {
                const list = visibleModels.filter((m) => m.provider === g.provider);
                const hasSelected = list.some((m) => m.id === activeModelId);
                return (
                  <DropdownMenuSub key={g.provider}>
                    <DropdownMenuSubTrigger>
                      <ModelSelectorLogo provider={g.provider} />
                      <span className={cn('truncate', hasSelected && 'font-medium text-foreground')}>
                        {g.label}
                      </span>
                      <span className="ml-auto text-[10px] text-muted-foreground">
                        {list.length}
                      </span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="scroll-smooth overscroll-contain">
                      <ModelSelectorLabel>{g.label}</ModelSelectorLabel>
                      {list.map((m) => (
                        <ModelSelectorItem
                          key={m.id}
                          id={m.id}
                          tag={m.tag}
                          description={m.description}
                          disabled={m.disabled}
                        >
                          <ModelSelectorLogo provider={m.provider} />
                          <ModelSelectorName>{m.name}</ModelSelectorName>
                        </ModelSelectorItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                );
              })}
            </>
          ) : (
            <div
              className={cn(
                (searchable || models.length > 8) &&
                  'max-h-60 overflow-y-auto overscroll-contain scroll-smooth [scrollbar-width:thin]'
              )}
            >
              <AnimatePresence initial={false}>
                {renderedGroups.map((g, gIdx) => {
                  const list = visibleModels.filter((m) => m.provider === g.provider);
                  return (
                    <motion.div
                      key={g.provider}
                      initial={prefersReducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={{ duration: 0.14, ease: EASE_OUT }}
                    >
                      {gIdx > 0 && <ModelSelectorSeparator />}
                      <ModelSelectorGroup>
                        <ModelSelectorLabel>{g.label}</ModelSelectorLabel>
                        {list.map((m) => (
                          <ModelSelectorItem
                            key={m.id}
                            id={m.id}
                            tag={m.tag}
                            description={m.description}
                            shortcut={showShortcuts ? m.shortcut : undefined}
                            disabled={m.disabled}
                          >
                            <ModelSelectorLogo provider={m.provider} />
                            <ModelSelectorName>{m.name}</ModelSelectorName>
                          </ModelSelectorItem>
                        ))}
                      </ModelSelectorGroup>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {effortMode === 'submenu' && (
            <>
              <ModelSelectorSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <EffortLevelIcon level={activeEffort} />
                  <span>Effort: {activeEffortObj.label}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {EFFORT_OPTIONS.map((opt) => (
                    <DropdownMenuItem
                      key={opt.id}
                      onSelect={() => handleEffort(opt.id)}
                      description={opt.description}
                    >
                      <EffortLevelIcon level={opt.id} />
                      <span>{opt.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </>
          )}
        </ModelSelectorContent>
      </ModelSelector>

      {effortMode === 'segmented' && (
        <EffortSegmentedControl
          value={activeEffort}
          onValueChange={handleEffort}
          size={size}
          shape={shape}
        />
      )}

      {effortMode === 'menu' && (
        <ModelSelector
          value={activeEffort}
          onValueChange={handleEffort}
          open={effortMenuOpen}
          onOpenChange={setEffortMenuOpen}
        >
          <ModelSelectorTrigger
            variant={variant}
            size={size}
            shape={shape}
            aria-label={`Reasoning effort: ${activeEffortObj.label}`}
            aria-keyshortcuts={showShortcuts ? 'Alt+E' : undefined}
          >
            <EffortLevelIcon level={activeEffort} />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={activeEffort}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 3, filter: 'blur(2px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -3, filter: 'blur(2px)' }
                }
                transition={{ duration: 0.14, ease: EASE_OUT }}
                className="inline-flex min-w-0 items-center"
              >
                <ModelSelectorName>{activeEffortObj.label}</ModelSelectorName>
              </motion.span>
            </AnimatePresence>
            {showShortcuts && (
              <kbd className="hidden sm:inline-block rounded bg-muted px-1 py-0.2 text-[9px] text-muted-foreground">
                {modLabel}E
              </kbd>
            )}
          </ModelSelectorTrigger>

          <ModelSelectorContent side={menuSide} className="w-52">
            <ModelSelectorLabel>Reasoning Effort</ModelSelectorLabel>
            {EFFORT_OPTIONS.map((opt) => (
              <ModelSelectorItem key={opt.id} id={opt.id} description={opt.description}>
                <EffortLevelIcon level={opt.id} />
                <span>{opt.label}</span>
              </ModelSelectorItem>
            ))}
          </ModelSelectorContent>
        </ModelSelector>
      )}
    </div>
  );
}

const MODELS_WITH_AUTO: ModelOption[] = [
  {
    id: 'auto',
    name: 'Auto',
    shortName: 'Auto',
    provider: 'auto',
    description: 'Picks best model per prompt',
    tag: 'Smart',
  },
  ...DEFAULT_MODELS.slice(0, 4),
];

const MODELS_WITH_DISABLED: ModelOption[] = [
  ...DEFAULT_MODELS.slice(0, 4),
  { id: 'o3-pro', name: 'o3-pro', provider: 'openai', tag: 'Enterprise', disabled: true },
];

const LARGE_MODEL_CATALOG: ModelOption[] = [
  ...DEFAULT_MODELS,
  { id: 'o3', name: 'o3', provider: 'openai', tag: 'Reasoning' },
  { id: 'o4-mini', name: 'o4-mini', provider: 'openai', tag: 'Fast' },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'openai', tag: '1M' },
  { id: 'claude-opus-4-1', name: 'Claude Opus 4.1', provider: 'anthropic', tag: 'Deep' },
  { id: 'claude-3-7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'anthropic', tag: 'Legacy' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash-Lite', provider: 'google', tag: 'Ultra-fast' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'google', tag: 'Legacy' },
];

export default function ModelSelectorDemo() {
  const [model, setModel] = useState('gpt-5');
  const [autoModel, setAutoModel] = useState('auto');
  const [effort, setEffort] = useState<EffortLevel>('medium');
  const [prompt, setPrompt] = useState('');
  const [lastPayload, setLastPayload] = useState<string | null>(null);

  const handleSend = () => {
    const text = prompt.trim() || 'Explain how middleware rate limiting works';
    setLastPayload(JSON.stringify({ text, body: { model, effort } }));
    setPrompt('');
  };

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* 1. Inside Prompt Composer (shadcn pattern) */}
        <section className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            1. Prompt Composer (Ghost Menus + AI SDK Payload)
          </p>
          <div className="rounded-2xl border-[0.5px] border-border/80 bg-neutral-50 px-3 pt-2.5 pb-2 dark:bg-neutral-900">
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              aria-label="Prompt message"
              placeholder="Ask the agent to inspect or update your code..."
              className="w-full resize-none bg-transparent text-base sm:text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2 pt-1.5">
              <ModelEffortBar
                modelId={model}
                effort={effort}
                onModelChange={setModel}
                onEffortChange={setEffort}
                variant="ghost"
                size="sm"
                menuSide="top"
              />
              <button
                type="button"
                onClick={handleSend}
                aria-label="Send message"
                className="inline-flex h-7 w-7 [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-white transition-[background-color,transform] duration-150 [-webkit-tap-highlight-color:transparent] hover:bg-[#1d4ed8] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <ArrowUp className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
              </button>
            </div>
          </div>
          {lastPayload && (
            <p className="truncate font-mono text-[10px] text-muted-foreground" aria-live="polite">
              {lastPayload}
            </p>
          )}
        </section>

        {/* 2. Trigger Variants & Shapes */}
        <section className="space-y-2.5 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            2. Trigger Variants (`outline`, `secondary`, `tinted`, `ghost`) &amp; Sharp Rounded
          </p>
          <div className="flex flex-col gap-2.5">
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              variant="outline"
            />
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              variant="secondary"
            />
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              variant="tinted"
            />
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              variant="ghost"
            />
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              variant="outline"
              shape="rounded"
            />
          </div>
        </section>

        {/* 3. Segmented Effort + Logo Group */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            3. Segmented Effort &amp; Multi-Provider Logo Group
          </p>
          <ModelEffortBar
            modelId={model}
            effort={effort}
            onModelChange={setModel}
            onEffortChange={setEffort}
            effortMode="segmented"
            showLogoGroup
          />
        </section>

        {/* 4. Auto Routing + Unified Submenu Mode */}
        <section className="space-y-2.5 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            4. Auto Routing &amp; Unified Submenu Mode
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ModelEffortBar
              models={MODELS_WITH_AUTO}
              modelId={autoModel}
              effort={effort}
              onModelChange={setAutoModel}
              onEffortChange={setEffort}
            />
            <ModelEffortBar
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              effortMode="submenu"
            />
          </div>
        </section>

        {/* 5. Shortcuts & Disabled Item */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            5. Keyboard Shortcuts &amp; Disabled Model
          </p>
          <ModelEffortBar
            models={MODELS_WITH_DISABLED}
            modelId={model}
            effort={effort}
            onModelChange={setModel}
            onEffortChange={setEffort}
            showShortcuts
          />
        </section>

        {/* 6. Large Catalog: Provider Submenus vs Scrollable Searchable List */}
        <section className="space-y-2.5 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            6. Large Catalog (Provider Submenus &amp; Flat Scrollable Search)
          </p>
          <div className="flex flex-col gap-2.5">
            <ModelEffortBar
              models={LARGE_MODEL_CATALOG}
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              catalogLayout="submenus"
              searchable
            />
            <ModelEffortBar
              models={LARGE_MODEL_CATALOG}
              modelId={model}
              effort={effort}
              onModelChange={setModel}
              onEffortChange={setEffort}
              catalogLayout="grouped"
              searchable
            />
          </div>
        </section>
      </div>
    </div>
  );
}
