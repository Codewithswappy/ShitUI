'use client';

import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Plus, RotateCcw } from 'lucide-react';
import {
  dedupeSourceUrls,
  Sources,
  SourcesTrigger,
  SourcesContent,
  Source,
  type SourceUrlPart,
} from '@/components/ui/ai-elements/source-links';

const AI_SDK_DEMO_PARTS: SourceUrlPart[] = [
  { type: 'source-url', url: 'https://nextjs.org/docs/app/building-your-application/routing', title: 'Next.js Routing' },
  { type: 'source-url', url: 'https://react.dev/reference/react/useTransition', title: 'useTransition' },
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

export function SourceLinksDemo() {
  const dedupedSources = dedupeSourceUrls(AI_SDK_DEMO_PARTS);
  const [stripCount, setStripCount] = useState(2);

  return (
    <div className="flex w-full max-w-md flex-col gap-4 p-2">
      <div className="space-y-2">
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
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Sources>
          <SourcesTrigger
            count={FALLBACK_PARTS.length}
            previewUrls={FALLBACK_PARTS.map((s) => s.url)}
          />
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
        <button
          type="button"
          onClick={() =>
            setStripCount((c) => (c >= dedupedSources.length ? 2 : c + 1))
          }
          className="inline-flex min-h-7 sm:min-h-6 cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-border/70 bg-muted/40 px-2.5 sm:px-2 text-[10.5px] font-normal text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] hover:bg-muted/75 hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
    </div>
  );
}

export { SourceLinksDemo as SourcesDemo };
export default SourceLinksDemo;
