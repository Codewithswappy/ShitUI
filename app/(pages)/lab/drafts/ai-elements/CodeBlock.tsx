'use client';

import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useId,
} from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Copy, Check, Download, FileCode2, WrapText, ChevronDown } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type CodeBlockVariant = 'default' | 'destructive';
export type CodeBlockSize = 'default' | 'sm';
export type CodeBlockLineVariant = 'default' | 'added' | 'removed' | 'highlighted';

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'async',
  'await',
  'function',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'try',
  'catch',
  'throw',
  'new',
  'type',
  'interface',
  'as',
  'true',
  'false',
  'null',
  'undefined',
]);

const TOKEN_REGEX =
  /(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g;

export function highlightLineTokens(line: string): React.ReactNode {
  if (!line) return '\u00A0';

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    const nextChar = line[match.index + token.length];
    let cls = '';

    if (token.startsWith('//')) {
      cls = 'italic text-muted-foreground/85';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      cls = 'text-emerald-700 dark:text-emerald-300';
    } else if (/^\d/.test(token)) {
      cls = 'text-amber-700 dark:text-amber-300';
    } else if (KEYWORDS.has(token)) {
      cls = 'text-rose-600 dark:text-rose-400';
    } else if (nextChar === '(' || /^[A-Z]/.test(token)) {
      cls = 'text-violet-600 dark:text-violet-300';
    } else if (nextChar === ':') {
      cls = 'text-sky-700 dark:text-sky-300';
    }

    nodes.push(
      cls ? (
        <span key={match.index} className={cls}>
          {token}
        </span>
      ) : (
        token
      )
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : '\u00A0';
}

interface CodeBlockContextValue {
  variant: CodeBlockVariant;
  size: CodeBlockSize;
}

const CodeBlockContext = createContext<CodeBlockContextValue>({
  variant: 'default',
  size: 'default',
});

const CodeBlockHeaderContext = createContext(false);

const LineNumberContext = createContext<{
  lineNumbers: boolean;
  startLine: number;
  gutterWidth: number;
  highlight: boolean;
}>({
  lineNumbers: false,
  startLine: 1,
  gutterWidth: 2,
  highlight: false,
});

export interface CodeBlockProps {
  variant?: CodeBlockVariant;
  size?: CodeBlockSize;
  /** Shorthand props for single-tag usage (<CodeBlock code="..." />) */
  code?: string;
  language?: string;
  filename?: string;
  showCopy?: boolean;
  showDownload?: boolean;
  showLineNumbers?: boolean;
  highlight?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function CodeBlock({
  variant = 'default',
  size = 'default',
  code,
  language,
  filename,
  showCopy = true,
  showDownload = false,
  showLineNumbers = false,
  highlight = true,
  children,
  className,
}: CodeBlockProps) {
  const prefersReducedMotion = useReducedMotion();

  const content =
    children ??
    (code !== undefined ? (
      <>
        {(filename || language || showCopy || showDownload) && (
          <CodeBlockHeader>
            <CodeBlockTitle>{filename ?? language ?? 'text'}</CodeBlockTitle>
            {(showCopy || showDownload) && (
              <CodeBlockActions>
                {showDownload && (
                  <CodeBlockDownloadButton
                    value={code}
                    filename={filename ?? `snippet.${language ?? 'txt'}`}
                  />
                )}
                {showCopy && <CodeBlockCopyButton value={code} />}
              </CodeBlockActions>
            )}
          </CodeBlockHeader>
        )}
        <CodeBlockContent lineNumbers={showLineNumbers} highlight={highlight}>
          {code}
        </CodeBlockContent>
      </>
    ) : null);

  return (
    <CodeBlockContext.Provider value={{ variant, size }}>
      <motion.div
        layout={prefersReducedMotion ? false : 'position'}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className={cn(
          'group/code relative w-full min-w-0 max-w-md overflow-hidden',
          size === 'sm' ? 'rounded-lg' : 'rounded-xl',
          variant === 'destructive'
            ? 'bg-rose-500/[0.08] text-rose-950 dark:bg-rose-500/[0.12] dark:text-rose-100'
            : 'bg-[#E5E5E5] text-foreground dark:bg-[#262626]',
          className
        )}
      >
        {content}
      </motion.div>
    </CodeBlockContext.Provider>
  );
}

export function CodeBlockHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { variant, size } = useContext(CodeBlockContext);

  return (
    <CodeBlockHeaderContext.Provider value={true}>
      <div
        className={cn(
          'flex items-center justify-between gap-2 border-b',
          variant === 'destructive' ? 'border-rose-500/15' : 'border-border/40',
          size === 'sm' ? 'px-3.5 py-1.5' : 'px-4 py-2',
          className
        )}
      >
        {children}
      </div>
    </CodeBlockHeaderContext.Provider>
  );
}

export function CodeBlockTitle({
  icon,
  children,
  className,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const { variant } = useContext(CodeBlockContext);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-1.5',
        variant === 'destructive'
          ? 'text-rose-700 dark:text-rose-300'
          : 'text-foreground/85',
        className
      )}
    >
      <motion.span
        initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        className="shrink-0 text-muted-foreground"
        aria-hidden="true"
      >
        {icon ?? <FileCode2 className="h-3.5 w-3.5 stroke-[1.6]" />}
      </motion.span>
      <span className="truncate font-mono text-[11px] font-medium tracking-tight">{children}</span>
    </div>
  );
}

export function CodeBlockActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const inHeader = useContext(CodeBlockHeaderContext);

  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-0.5',
        !inHeader && [
          'absolute top-2 right-2 z-10 rounded-full bg-background/80 p-0.5 backdrop-blur-sm',
          'shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:bg-background/70',
          'opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover/code:opacity-100 group-focus-within/code:opacity-100 [@media(hover:none)]:opacity-100',
        ],
        className
      )}
    >
      {children}
    </div>
  );
}

export interface CodeBlockCopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function CodeBlockCopyButton({
  value,
  className,
  ...props
}: CodeBlockCopyButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    props.onClick?.(e);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Copied' : 'Copy code'}
        className={cn(
          'group inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-muted/80 hover:text-foreground active:scale-[0.94]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          className
        )}
        {...props}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
            >
              <Check className="h-3 w-3 stroke-[2]" aria-hidden="true" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Copy
                className="h-3 w-3 stroke-[1.6] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                aria-hidden="true"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Code copied to clipboard' : ''}
      </span>
    </>
  );
}

export interface CodeBlockDownloadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  filename?: string;
}

export function CodeBlockDownloadButton({
  value,
  filename = 'snippet.txt',
  className,
  ...props
}: CodeBlockDownloadButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [downloaded, setDownloaded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
    props.onClick?.(e);
    try {
      const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename.split('/').pop() || 'snippet.txt';
      a.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setDownloaded(false), 1600);
    } catch {
      // Ignore download errors
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleDownload}
        aria-label={downloaded ? `Downloaded ${filename}` : `Download ${filename}`}
        className={cn(
          'group inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-muted/80 hover:text-foreground active:scale-[0.94]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          className
        )}
        {...props}
      >
        <AnimatePresence mode="wait" initial={false}>
          {downloaded ? (
            <motion.span
              key="done"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center text-emerald-600 dark:text-emerald-400"
            >
              <Check className="h-3 w-3 stroke-[2]" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="download"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              <Download
                className="h-3 w-3 stroke-[1.6] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[1px]"
                aria-hidden="true"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {downloaded ? `Downloaded ${filename}` : ''}
      </span>
    </>
  );
}

export interface CodeBlockContentProps extends React.HTMLAttributes<HTMLPreElement> {
  children: React.ReactNode;
  wrap?: boolean;
  lineNumbers?: boolean;
  startLine?: number;
  highlight?: boolean;
}

export function CodeBlockContent({
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  highlight = true,
  tabIndex = 0,
  className,
  ...props
}: CodeBlockContentProps) {
  const { size } = useContext(CodeBlockContext);
  const prefersReducedMotion = useReducedMotion();
  const measureRef = useRef<HTMLDivElement | null>(null);
  const [contentHeight, setContentHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const el = measureRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const h = Math.ceil(el.scrollHeight);
      if (h > 0) setContentHeight(h);
    };
    update();
    document.fonts?.ready?.then(update);

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isString = typeof children === 'string';
  const stringLines = isString ? children.replace(/\n$/, '').split('\n') : [];
  const childArray = !isString ? React.Children.toArray(children) : [];
  const lineCount = isString ? stringLines.length : childArray.length;
  const maxNum = startLine + Math.max(0, lineCount - 1);
  const gutterWidth = String(maxNum).length;

  return (
    <pre
      dir="ltr"
      tabIndex={tabIndex}
      role="region"
      aria-label={props['aria-label'] ?? 'Code block'}
      className={cn(
        'w-full max-w-full font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        wrap ? 'whitespace-pre-wrap break-words overflow-x-hidden overflow-y-auto' : 'overflow-auto whitespace-pre',
        size === 'sm' ? 'text-[11px]' : 'text-xs',
        className
      )}
      {...props}
    >
      <motion.div
        initial={false}
        animate={{ height: contentHeight ?? 'auto' }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
        className={cn(wrap ? 'w-full' : 'w-max min-w-full')}
      >
        <div
          ref={measureRef}
          className={cn(
            wrap ? 'w-full' : 'w-max min-w-full',
            size === 'sm' ? 'px-2.5 py-1.5' : 'px-4 py-3'
          )}
        >
          <motion.code
            key={wrap ? 'wrapped' : 'unwrapped'}
            initial={prefersReducedMotion ? false : { opacity: 0.72, y: wrap ? 2 : -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className={cn(
              'block',
              size === 'sm' && '!text-[11px] !leading-snug',
              wrap ? 'w-full' : 'w-max min-w-full'
            )}
          >
          {isString ? (
            stringLines.map((line, i) => (
              <span key={i} className="flex transition-colors duration-100 hover:bg-foreground/[0.025] dark:hover:bg-white/[0.025]">
                {lineNumbers && (
                  <span
                    aria-hidden="true"
                    style={{ minWidth: `${gutterWidth}ch` }}
                    className="mr-3 inline-block shrink-0 select-none text-right tabular-nums text-muted-foreground/50"
                  >
                    {startLine + i}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  {highlight ? highlightLineTokens(line) : line.length > 0 ? line : '\n'}
                </span>
              </span>
            ))
          ) : (
            <LineNumberContext.Provider value={{ lineNumbers, startLine, gutterWidth, highlight }}>
              {childArray.map((child, idx) =>
                React.isValidElement<{ ['data-line-index']?: number }>(child)
                  ? React.cloneElement(child, { 'data-line-index': idx })
                  : child
              )}
            </LineNumberContext.Provider>
          )}
          </motion.code>
        </div>
      </motion.div>
    </pre>
  );
}

export interface CodeBlockLineProps {
  variant?: CodeBlockLineVariant;
  lineNumber?: number;
  animateIn?: boolean;
  delay?: number;
  children: React.ReactNode;
  className?: string;
  'data-line-index'?: number;
}

export function CodeBlockLine({
  variant = 'default',
  lineNumber,
  animateIn = false,
  delay = 0,
  children,
  className,
  'data-line-index': lineIndex = 0,
}: CodeBlockLineProps) {
  const { lineNumbers, startLine, gutterWidth, highlight } = useContext(LineNumberContext);
  const prefersReducedMotion = useReducedMotion();

  const marker = variant === 'added' ? '+' : variant === 'removed' ? '−' : null;
  const displayNumber = lineNumber ?? startLine + lineIndex;

  const renderedChildren =
    typeof children === 'string' && highlight ? highlightLineTokens(children) : children;

  return (
    <motion.span
      initial={animateIn && !prefersReducedMotion ? { opacity: 0, y: 3 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, delay: animateIn && !prefersReducedMotion ? delay : 0, ease: EASE_OUT }}
      className={cn(
        '-mx-3 flex px-3 transition-colors duration-100',
        variant === 'default' && 'hover:bg-foreground/[0.025] dark:hover:bg-white/[0.025]',
        variant === 'added' &&
          'bg-emerald-500/12 text-emerald-950 hover:bg-emerald-500/16 dark:bg-emerald-500/15 dark:text-emerald-100',
        variant === 'removed' &&
          'bg-rose-500/12 text-rose-950 hover:bg-rose-500/16 dark:bg-rose-500/15 dark:text-rose-100',
        variant === 'highlighted' &&
          'bg-foreground/[0.05] hover:bg-foreground/[0.07] dark:bg-white/[0.06] dark:hover:bg-white/[0.08]',
        className
      )}
    >
      {lineNumbers && (
        <span
          aria-hidden="true"
          style={{ minWidth: `${gutterWidth}ch` }}
          className="mr-3 inline-block shrink-0 select-none text-right tabular-nums text-muted-foreground/50"
        >
          {displayNumber}
        </span>
      )}
      {marker && (
        <span
          aria-hidden="true"
          className={cn(
            'mr-2 inline-block w-2.5 shrink-0 select-none font-semibold',
            variant === 'added' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          )}
        >
          {marker}
        </span>
      )}
      <span className="min-w-0 flex-1">{renderedChildren}</span>
    </motion.span>
  );
}

export function CodeBlockFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center px-3 py-1.5',
        className
      )}
    >
      {children}
    </div>
  );
}

const ALL_LINES: Array<{ variant: CodeBlockLineVariant; text: string }> = [
  { variant: 'default', text: 'import { streamText } from "ai";' },
  { variant: 'default', text: 'import { rateLimit } from "@/lib/rate-limit";' },
  { variant: 'default', text: '' },
  { variant: 'default', text: 'export async function POST(request: Request) {' },
  { variant: 'default', text: '  const { messages, sessionId } = await request.json();' },
  { variant: 'removed', text: '  const allowed = await rateLimit.check(sessionId);' },
  { variant: 'added', text: '  const allowed = await rateLimit.consume(sessionId, 20);' },
  { variant: 'default', text: '' },
  { variant: 'highlighted', text: '  const result = streamText({' },
  { variant: 'highlighted', text: '    model: "anthropic/claude-sonnet-4.5",' },
  { variant: 'highlighted', text: '    system: "Answer concisely with verifiable steps and cite every source.",' },
  { variant: 'highlighted', text: '    messages,' },
  { variant: 'default', text: '  });' },
  { variant: 'default', text: '' },
  { variant: 'added', text: '  if (!allowed) return new Response("Rate limit", { status: 429 });' },
  { variant: 'default', text: '  return result.toUIMessageStreamResponse();' },
  { variant: 'default', text: '}' },
];

export default function CodeBlockDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [wrap, setWrap] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();

  const rawCode = ALL_LINES.map((l) => l.text).join('\n');

  return (
    <LayoutGroup>
      <div className="flex min-h-[260px] w-full flex-col items-center justify-start p-4 pt-5">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
            <CodeBlockActions>
              <button
                type="button"
                aria-label="Wrap lines"
                aria-pressed={wrap}
                onClick={() => setWrap((v) => !v)}
                className={cn(
                  'group inline-flex min-h-8 sm:min-h-7 cursor-pointer items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-medium',
                  '[-webkit-tap-highlight-color:transparent]',
                  'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  'active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  wrap
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                <WrapText
                  className="h-3 w-3 stroke-[1.6] transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  aria-hidden="true"
                />
              </button>
              <CodeBlockDownloadButton value={rawCode} filename="route.ts" />
              <CodeBlockCopyButton value={rawCode} />
            </CodeBlockActions>
          </CodeBlockHeader>

          <div className="relative">
            <motion.div
              initial={false}
              animate={{ maxHeight: expanded ? 460 : 210 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <CodeBlockContent
                id={contentId}
                wrap={wrap}
                lineNumbers
                startLine={1}
                highlight
                className={expanded ? 'max-h-[460px]' : 'max-h-[210px]'}
              >
                {ALL_LINES.map((line, i) => (
                  <CodeBlockLine key={i} lineNumber={i + 1} variant={line.variant}>
                    {line.text || '\u00A0'}
                  </CodeBlockLine>
                ))}
              </CodeBlockContent>
            </motion.div>

            <div className="pointer-events-none absolute right-2.5 bottom-2 flex justify-end">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={contentId}
                onClick={() => setExpanded((v) => !v)}
                className="pointer-events-auto group inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full bg-background/90 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-[0_1px_4px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-sm [-webkit-tap-highlight-color:transparent] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-background hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-neutral-900/90 dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={expanded ? 'less' : 'more'}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                  >
                    {expanded ? 'Show less' : 'Show more'}
                  </motion.span>
                </AnimatePresence>
                <motion.span
                  animate={{ rotate: expanded ? 180 : 0 }}
                  transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
                  className="inline-flex"
                  aria-hidden="true"
                >
                  <ChevronDown className="h-3 w-3 stroke-[1.6]" />
                </motion.span>
              </button>
            </div>
          </div>
        </CodeBlock>
      </div>
    </LayoutGroup>
  );
}
