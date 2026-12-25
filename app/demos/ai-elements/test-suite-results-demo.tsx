'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { TestResults, type TestCaseResult, type TestSuiteResult } from '@/components/ui/ai-elements/test-suite-results';

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Live Checkout Run + Multi-Suite with Skipped Tests)          */
/* -------------------------------------------------------------------------- */

const CHECKOUT_SUITES: TestSuiteResult[] = [
  {
    id: 'cart',
    file: 'cart.test.ts',
    cases: [
      { id: 'c1', name: 'adds an item', status: 'passed', durationMs: 12 },
      { id: 'c2', name: 'removes an item', status: 'passed', durationMs: 9 },
      { id: 'c3', name: 'applies a discount code', status: 'passed', durationMs: 15 },
    ],
  },
  {
    id: 'payment',
    file: 'payment.test.ts',
    cases: [
      { id: 'p1', name: 'charges the saved card', status: 'passed', durationMs: 24 },
      {
        id: 'p2',
        name: 'retries a declined card',
        status: 'failed',
        durationMs: 41,
        error: 'Expected 2 charge attempts, received 1',
        stack: '  at Object.<anonymous> (src/payment.test.ts:58:22)',
      },
    ],
  },
];

const MULTI_SUITES: TestSuiteResult[] = [
  {
    id: 'auth',
    file: 'auth.test.ts',
    cases: [
      { id: 'a1', name: 'signs session cookie', status: 'passed', durationMs: 11 },
      { id: 'a2', name: 'rotates refresh token', status: 'passed', durationMs: 18 },
      { id: 'a3', name: 'rejects expired token', status: 'passed', durationMs: 8 },
    ],
  },
  {
    id: 'user-api',
    file: 'user-api.test.ts',
    cases: [
      { id: 'u1', name: 'creates a user', status: 'passed', durationMs: 19 },
      {
        id: 'u2',
        name: 'updates a user profile',
        status: 'failed',
        durationMs: 32,
        error: 'Expected status 200, received 500',
      },
      { id: 'u3', name: 'deletes a user', status: 'skipped' },
    ],
  },
];

export function TestSuiteResultsDemo() {
  const [stage, setStage] = useState(5);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (stage >= 5) return;
    const timer = setTimeout(() => setStage((s) => s + 1), 550);
    return () => clearTimeout(timer);
  }, [stage, runId]);

  const isStreaming = stage < 5;
  const liveSuites: TestSuiteResult[] = CHECKOUT_SUITES.map((suite, sIdx) => ({
    ...suite,
    cases: suite.cases
      .map((tc, cIdx): TestCaseResult => {
        const flatIdx = sIdx === 0 ? cIdx : 3 + cIdx;
        if (flatIdx < stage) return tc;
        return { ...tc, status: 'running', error: undefined, stack: undefined };
      })
      .filter((_, cIdx) => (sIdx === 0 ? cIdx : 3 + cIdx) <= stage),
  })).filter((s) => s.cases.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {isStreaming ? 'Running checkout tests…' : 'Test run complete'}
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

      <TestResults key={`live-${runId}`} suites={liveSuites} isStreaming={isStreaming} />
    </div>
  );
}

export { TestSuiteResultsDemo as TestResultsDemo };
export default TestSuiteResultsDemo;
