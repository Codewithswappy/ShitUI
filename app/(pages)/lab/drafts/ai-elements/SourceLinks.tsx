'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Globe, Plus, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from './ActivityTrace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface SourceUrlPart {
  type?: string;
  url: string;
  title?: string;
}

export interface SourceLink {
  id?: string;
  url: string;
  title?: string;
}

/**
 * Safely extracts a clean hostname from a URL for display when `title` is omitted.
 */
export function getSourceHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Returns a favicon URL for a given page URL.
 */
export function getSourceFaviconUrl(url: string): string | null {
  try {
    const hostname = new URL(url).hostname;
    if (!hostname) return null;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`;
  } catch {
    return null;
  }
}

/**
 * Deduplicates AI SDK `source-url` message parts by `url` while preserving order.
 */
export function dedupeSourceUrls<T extends SourceUrlPart>(parts: readonly T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const part of parts) {
    if (part.type && part.type !== 'source-url') continue;
    if (!part.url || seen.has(part.url)) continue;
    seen.add(part.url);
    result.push(part);
  }

  return result;
}

function SourceFavicon({
  href,
  src,
  className,
}: {
  href: string;
  src?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const faviconSrc = src ?? getSourceFaviconUrl(href);

  if (!faviconSrc || failed) {
    return (
      <Globe
        className={cn('h-3 w-3 shrink-0 stroke-[1.6] text-muted-foreground/80', className)}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={faviconSrc}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn(
        'h-3.5 w-3.5 shrink-0 rounded-[3px] object-contain',
        !prefersReducedMotion && 'transition-opacity duration-150 ease-out',
        loaded ? 'opacity-100' : 'opacity-0',
        className
      )}
    />
  );
}

export interface SourcesProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

/**
 * Collapsible Trace container for the sources cited in an assistant reply.
 */
export function Sources({
  children,
  open,
  defaultOpen,
  onOpenChange,
  isExpanded,
  defaultExpanded = false,
  onExpandedChange,
  className,
}: SourcesProps) {
  return (
    <Trace className={cn('w-full max-w-md', className)}>
      <TraceCollapsible
        isExpanded={isExpanded ?? open}
        defaultExpanded={defaultExpanded ?? defaultOpen}
        onExpandedChange={onExpandedChange ?? onOpenChange}
      >
        {children}
      </TraceCollapsible>
    </Trace>
  );
}

export interface SourcesTriggerProps {
  count: number;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  previewUrls?: readonly string[];
  className?: string;
}

/**
 * Trigger line announcing how many sources are attached before expanding.
 */
export function SourcesTrigger({
  count,
  children,
  icon,
  previewUrls,
  className,
}: SourcesTriggerProps) {
  const label =
    children ?? `Used ${count} ${count === 1 ? 'source' : 'sources'}`;

  const previewList = previewUrls?.slice(0, 3) ?? [];

  return (
    <TraceCollapsibleTrigger
      className={cn(
        'group/sources-trigger rounded-md transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]',
        className
      )}
    >
      <TraceLine>
        {previewList.length > 0 ? (
          <span
            className="flex shrink-0 items-center -space-x-1 transition-[margin] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sources-trigger:-space-x-0.5"
            aria-hidden="true"
          >
            {previewList.map((url, idx) => (
              <span
                key={url}
                style={{ zIndex: previewList.length - idx }}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-background ring-1 ring-background transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sources-trigger:scale-[1.04]"
              >
                <SourceFavicon href={url} className="h-3 w-3 rounded-full" />
              </span>
            ))}
          </span>
        ) : (
          <TraceIcon className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sources-trigger:scale-105">
            {icon ?? <Globe className="h-3.5 w-3.5 stroke-[1.6]" />}
          </TraceIcon>
        )}
        <TraceTitle className="transition-colors duration-150">{label}</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
  );
}

export interface SourcesContentProps {
  children: React.ReactNode;
  keepMounted?: boolean;
  className?: string;
}

/**
 * Collapsible list rail holding compact `Source` pills.
 */
export function SourcesContent({
  children,
  keepMounted = false,
  className,
}: SourcesContentProps) {
  return (
    <TraceCollapsibleContent keepMounted={keepMounted} className={className}>
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">{children}</div>
    </TraceCollapsibleContent>
  );
}

export interface SourceProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  href: string;
  title?: string;
  faviconUrl?: string;
  showDomain?: boolean;
  icon?: React.ReactNode;
  index?: number;
}

/**
 * Compact cited source pill inside `SourcesContent` (or standalone).
 * Displays the real website favicon with graceful Globe fallback, falls back to hostname
 * when `title` is omitted, and announces new-tab navigation to screen readers.
 */
export function Source({
  href,
  title,
  faviconUrl,
  showDomain = false,
  icon,
  index = 0,
  className,
  children,
  ...props
}: SourceProps) {
  const prefersReducedMotion = useReducedMotion();
  const hostname = getSourceHostname(href);
  const displayTitle = title?.trim() || hostname;
  const hasSeparateTitle = Boolean(title?.trim()) && title?.trim() !== hostname;

  return (
    <motion.div
      layout={prefersReducedMotion ? false : 'position'}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.96, y: 3, filter: 'blur(2px)' }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
      }
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.97, y: -2, filter: 'blur(2px)' }
      }
      transition={{
        duration: 0.16,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.03, 0.18),
        ease: EASE_OUT,
      }}
      className="inline-flex max-w-full"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group/source inline-flex min-h-7 sm:min-h-6 max-w-full min-w-0 items-center gap-1.5 rounded-full border-[0.5px] border-border/75 bg-muted/45 px-2.5 py-0.5 sm:px-2 text-[11px] font-normal text-foreground/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_0_4px_rgba(255,255,255,0.3)] transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:border-border hover:bg-muted/80 hover:text-foreground hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),inset_0_0_5px_rgba(255,255,255,0.35)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background dark:bg-muted/35 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),inset_0_0_4px_rgba(255,255,255,0.03)] dark:hover:bg-muted/65 dark:hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),inset_0_0_5px_rgba(255,255,255,0.05)]',
          className
        )}
        {...props}
      >
        <span
          className="inline-flex shrink-0 items-center transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/source:scale-105"
          aria-hidden="true"
        >
          {icon ?? <SourceFavicon href={href} src={faviconUrl} />}
        </span>
        <span className="max-w-[140px] truncate leading-[1.35] font-normal tracking-tight">
          {children ?? displayTitle}
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
        {showDomain && hasSeparateTitle && (
          <span className="shrink-0 text-[10px] leading-[1.35] text-muted-foreground transition-colors duration-150 group-hover/source:text-foreground/80">
            {hostname}
          </span>
        )}
        <ArrowUpRight
          className="h-2.5 w-2.5 shrink-0 stroke-[1.7] text-muted-foreground/60 transition-[color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/source:translate-x-[1.5px] group-hover/source:-translate-y-[1.5px] group-hover/source:text-foreground"
          aria-hidden="true"
        />
      </a>
    </motion.div>
  );
}

const AI_SDK_DEMO_PARTS: SourceUrlPart[] = [
  { type: 'source-url', url: 'https://nextjs.org/docs/app/building-your-application/routing', title: 'Next.js Routing' },
  { type: 'source-url', url: 'https://react.dev/reference/react/useTransition', title: 'useTransition' },
  // Duplicate URL intentionally included to verify AI SDK dedupeSourceUrls
  { type: 'source-url', url: 'https://nextjs.org/docs/app/building-your-application/routing', title: 'Next.js Routing' },
  { type: 'source-url', url: 'https://tailwindcss.com/docs/theme', title: 'Theme Variables' },
  { type: 'source-url', url: 'https://ui.shadcn.com/docs/components/aria/trace', title: 'shadcn Trace' },
];

const FALLBACK_PARTS: SourceUrlPart[] = [
  { type: 'source-url', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver' },
  { type: 'source-url', url: 'https://github.com/vercel/ai', title: 'Vercel AI SDK' },
];

const SINGLE_SOURCE: SourceUrlPart[] = [
  { type: 'source-url', url: 'https://stripe.com/docs/billing/subscriptions/overview', title: 'Billing Docs' },
];

export default function SourcesDemo() {
  const dedupedSources = dedupeSourceUrls(AI_SDK_DEMO_PARTS);
  const [stripCount, setStripCount] = useState(2);

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* 1. Default Expandable with Real Source Logos + Stacked Preview */}
        <section className="space-y-2">
          <p className="text-[11px] font-medium text-muted-foreground">
            1. Collapsible Sources (Stacked Logos + Deduplicated AI SDK Parts)
          </p>
          <p className="text-xs leading-relaxed text-foreground/90">
            App Router layouts stream nested segments with React transitions and CSS theme tokens.
          </p>
          <Sources defaultOpen>
            <SourcesTrigger
              count={dedupedSources.length}
              previewUrls={dedupedSources.map((s) => s.url)}
            />
            <SourcesContent>
              {dedupedSources.map((source, idx) => (
                <Source
                  key={source.url}
                  href={source.url}
                  title={source.title}
                  index={idx}
                />
              ))}
            </SourcesContent>
          </Sources>
        </section>

        {/* 2. Domain Labels Enabled + Hostname Fallback */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            2. Hostname Fallback &amp; Domain Labels (`showDomain`)
          </p>
          <Sources defaultOpen>
            <SourcesTrigger count={FALLBACK_PARTS.length} />
            <SourcesContent>
              {FALLBACK_PARTS.map((source, idx) => (
                <Source
                  key={source.url}
                  href={source.url}
                  title={source.title}
                  showDomain
                  index={idx}
                />
              ))}
            </SourcesContent>
          </Sources>
        </section>

        {/* 3. Collapsed by Default (Single Source) */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            3. Collapsed by Default (Singular Label)
          </p>
          <Sources>
            <SourcesTrigger count={SINGLE_SOURCE.length} />
            <SourcesContent>
              {SINGLE_SOURCE.map((source, idx) => (
                <Source
                  key={source.url}
                  href={source.url}
                  title={source.title}
                  index={idx}
                />
              ))}
            </SourcesContent>
          </Sources>
        </section>

        {/* 4. Standalone Compact Pill Strip with Appear / Disappear */}
        <section className="space-y-2 border-t border-border/50 pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              4. Standalone Inline Pill Strip
            </p>
            <button
              type="button"
              onClick={() =>
                setStripCount((c) => (c >= dedupedSources.length ? 2 : c + 1))
              }
              className="inline-flex min-h-7 sm:min-h-6 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/70 bg-muted/40 px-2.5 sm:px-2 text-[10px] font-normal text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:bg-muted/75 hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {stripCount >= dedupedSources.length ? (
                <>
                  <RotateCcw className="h-2.5 w-2.5 stroke-[1.7]" aria-hidden="true" />
                  <span>Reset</span>
                </>
              ) : (
                <>
                  <Plus className="h-2.5 w-2.5 stroke-[1.7]" aria-hidden="true" />
                  <span>Add source</span>
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AnimatePresence initial={false} mode="popLayout">
              {dedupedSources.slice(0, stripCount).map((source, idx) => (
                <Source
                  key={source.url}
                  href={source.url}
                  title={source.title}
                  index={idx}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
}
