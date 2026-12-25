'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FileCode2 } from 'lucide-react';
import { StackTrace, type StackFrame } from '@/components/ui/ai-elements/error-stack-trace';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const FRAME_SNIPPETS: Record<string, { line: number; code: string }> = {
  'lib/pricing.ts:42:18': {
    line: 42,
    code: 'const tier = plan.seats >= 15 ? 0.8 : 1;',
  },
  'app/api/quote/route.ts:19:9': {
    line: 19,
    code: 'const total = calculateAnnualDiscount(body.plan);',
  },
  'node:internal/http:118:5': {
    line: 118,
    code: 'return handler(req, res);',
  },
  'node_modules/next/server:84:12': {
    line: 84,
    code: 'return await routeModule.handle(request, context);',
  },
};

export function ErrorStackTraceDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<StackFrame | null>(null);
  const snippet = selected ? FRAME_SNIPPETS[selected.location] : undefined;

  return (
    <div className="mx-auto flex min-h-[210px] w-full max-w-md flex-col justify-start gap-2.5 p-2 pt-4 text-xs">
      <StackTrace
        errorName="TypeError"
        message="Cannot read properties of undefined (reading 'seats')"
        defaultOpen
        onFrameClick={(frame) =>
          setSelected((prev) => (prev?.location === frame.location ? null : frame))
        }
        frames={[
          { fn: 'calculateAnnualDiscount', location: 'lib/pricing.ts:42:18' },
          { fn: 'POST /api/quote', location: 'app/api/quote/route.ts:19:9' },
          { fn: 'processRequest', location: 'node:internal/http:118:5', internal: true },
          { fn: 'runWithAsyncContext', location: 'node_modules/next/server:84:12', internal: true },
        ]}
      />

      <AnimatePresence initial={false}>
        {selected && snippet && (
          <motion.div
            key="frame-snippet-panel"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="border-border/75 bg-muted/45 rounded-lg border-[0.5px] px-3 py-2 font-mono text-[11px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected.location}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                >
                  <div className="text-muted-foreground mb-1 flex items-center gap-1.5 text-[10.5px]">
                    <FileCode2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{selected.location}</span>
                  </div>
                  <div className="text-foreground/90 flex items-baseline gap-2.5 overflow-x-auto">
                    <span className="text-muted-foreground/60 select-none tabular-nums">
                      {snippet.line}
                    </span>
                    <code className="whitespace-pre">{snippet.code}</code>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ErrorStackTraceDemo as StackTraceDemo };
export default ErrorStackTraceDemo;
