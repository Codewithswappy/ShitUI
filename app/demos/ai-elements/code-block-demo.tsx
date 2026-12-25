'use client';

import { useState, useId } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { WrapText, ChevronDown } from 'lucide-react';
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockDownloadButton, CodeBlockContent, CodeBlockLine, type CodeBlockLineVariant } from '@/components/ui/ai-elements/code-block';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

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

export function CodeBlockDemo() {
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
export default CodeBlockDemo;
