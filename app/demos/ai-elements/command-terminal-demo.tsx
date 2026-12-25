'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Trace } from '@/components/ui/ai-elements/activity-trace';
import { Terminal } from '@/components/ui/ai-elements/command-terminal';

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Multi-Command Stream + Exit Code Error)           */
/* -------------------------------------------------------------------------- */

const LINT_LINES = ['> eslint .', '✓ 0 warnings, 0 errors'];
const TEST_LINES = ['> vitest run', '✓ 7 tests passed (38ms)'];
const BUILD_LINES = [
  '> next build',
  '▲ Next.js 16.0.0 (Turbopack)',
  'Creating an optimized production build...',
  '✓ Compiled successfully in 1.4s',
  '✓ Generating static pages (12/12)',
];

const ERROR_LINES = [
  '> eslint .',
  'app/api/webhook/route.ts:18:7',
  "Error: 'signature' is assigned a value but never used. (@typescript-eslint/no-unused-vars)",
];

// Timeline:
// 0..2: lint running (0 -> 2 lines)
// 3..5: lint done (collapsed), test running (0 -> 2 lines)
// 6..11: test done (collapsed), build running (0 -> 5 lines)
// 12: all done (build stays open)
const MAX_STAGE = 12;

export function CommandTerminalDemo() {
  const [stage, setStage] = useState(0);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (stage >= MAX_STAGE) return;
    const delay = stage === 0 || stage === 3 || stage === 6 ? 450 : 480;
    const timer = setTimeout(() => setStage((s) => s + 1), delay);
    return () => clearTimeout(timer);
  }, [stage, runId]);

  const lintStreaming = stage < 3;
  const lintOutput = LINT_LINES.slice(0, Math.min(stage, LINT_LINES.length)).join('\n');

  const showTest = stage >= 3;
  const testStreaming = stage >= 3 && stage < 6;
  const testOutput = showTest
    ? TEST_LINES.slice(0, Math.min(stage - 3, TEST_LINES.length)).join('\n')
    : '';

  const showBuild = stage >= 6;
  const buildStreaming = stage >= 6 && stage < 12;
  const buildOutput = showBuild
    ? BUILD_LINES.slice(0, Math.min(stage - 6, BUILD_LINES.length)).join('\n')
    : '';

  const allDone = stage >= MAX_STAGE;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {allDone ? 'Checks & build complete' : 'Running commands…'}
        </span>
        <button
          type="button"
          onClick={() => {
            setRunId((r) => r + 1);
            setStage(0);
          }}
          className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <RotateCcw
            className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
            aria-hidden="true"
          />
          <span>Replay</span>
        </button>
      </div>

      <Trace key={`seq-${runId}`}>
        <Terminal
          command="pnpm lint"
          output={lintOutput}
          isStreaming={lintStreaming}
          autoCollapse
          elapsed={lintStreaming ? undefined : '0.6s'}
        />

        {showTest && (
          <Terminal
            command="pnpm test"
            output={testOutput}
            isStreaming={testStreaming}
            autoCollapse
            elapsed={testStreaming ? undefined : '1.1s'}
          />
        )}

        {showBuild && (
          <Terminal
            command="pnpm build"
            output={buildOutput}
            isStreaming={buildStreaming}
            elapsed={buildStreaming ? undefined : '1.9s'}
          />
        )}
      </Trace>
    </div>
  );
}

export { CommandTerminalDemo as TerminalDemo };
export default CommandTerminalDemo;
