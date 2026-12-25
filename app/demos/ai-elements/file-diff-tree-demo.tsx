'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronsDownUp, ChevronsUpDown, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FileTree, FileTreeFolder, FileTreeFile } from '@/components/ui/ai-elements/file-diff-tree';

const SPRING_SNAPPY = { type: 'spring', duration: 0.28, bounce: 0 } as const;

function CopyPathButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `Copied ${path}` : `Copy path ${path}`}
      className="text-muted-foreground hover:bg-foreground/[0.045] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.08] inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.94] sm:h-6 sm:w-6"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={copied ? 'ok' : 'cp'}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
          }
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }
          }
          transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
          className="inline-flex items-center justify-center"
        >
          {copied ? (
            <Check
              className="h-3 w-3 stroke-[2] text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <Copy className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Diff + Explorer Modes + Expand/Collapse All)                 */
/* -------------------------------------------------------------------------- */

const ALL_FOLDERS = ['app', 'app/api/webhooks', 'lib'];

export function FileDiffTreeDemo() {
  const [selected, setSelected] = useState('app/api/webhooks/route.ts');
  const [expanded, setExpanded] = useState<string[]>(ALL_FOLDERS);
  const [mode, setMode] = useState<'diff' | 'explorer'>('diff');

  const allOpen = expanded.length === ALL_FOLDERS.length;
  const toggleAll = () => setExpanded(allOpen ? [] : ALL_FOLDERS);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2.5 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Tree mode"
          className="border-border/70 bg-muted/60 inline-flex rounded-full border-[0.5px] p-0.5"
        >
          {(['diff', 'explorer'] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(m)}
                className={cn(
                  'focus-visible:ring-ring relative min-h-6 cursor-pointer rounded-full px-2.5 text-[10.5px] font-medium capitalize transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="filetree-mode-pill"
                    transition={SPRING_SNAPPY}
                    className="bg-background shadow-xs absolute inset-0 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{m}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleAll}
          aria-label={allOpen ? 'Collapse all folders' : 'Expand all folders'}
          className="text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
        >
          {allOpen ? (
            <ChevronsDownUp className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          ) : (
            <ChevronsUpDown className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          )}
          <span>{allOpen ? 'Collapse' : 'Expand'}</span>
        </button>
      </div>

      <FileTree
        selectedPath={selected}
        expandedPaths={expanded}
        onExpandedChange={setExpanded}
        onSelect={(path: string) => setSelected(path)}
      >
        <FileTreeFolder path="app" name="app">
          <FileTreeFolder path="app/api/webhooks" name="api/webhooks">
            <FileTreeFile
              path="app/api/webhooks/route.ts"
              name="route.ts"
              status={mode === 'diff' ? 'modified' : undefined}
              additions={mode === 'diff' ? 18 : undefined}
              deletions={mode === 'diff' ? 4 : undefined}
              actions={<CopyPathButton path="app/api/webhooks/route.ts" />}
            />
            <FileTreeFile
              path="app/api/webhooks/verify.ts"
              name="verify.ts"
              status={mode === 'diff' ? 'added' : undefined}
              additions={mode === 'diff' ? 42 : undefined}
              actions={<CopyPathButton path="app/api/webhooks/verify.ts" />}
            />
          </FileTreeFolder>
          <FileTreeFile
            path="app/page.tsx"
            name="page.tsx"
            status={mode === 'diff' ? 'modified' : undefined}
            additions={mode === 'diff' ? 6 : undefined}
            deletions={mode === 'diff' ? 2 : undefined}
            actions={<CopyPathButton path="app/page.tsx" />}
          />
        </FileTreeFolder>

        <FileTreeFolder path="lib" name="lib">
          <FileTreeFile
            path="lib/legacy-hmac.ts"
            name="legacy-hmac.ts"
            status={mode === 'diff' ? 'deleted' : undefined}
            deletions={mode === 'diff' ? 31 : undefined}
            actions={<CopyPathButton path="lib/legacy-hmac.ts" />}
          />
        </FileTreeFolder>
      </FileTree>
    </div>
  );
}

export { FileDiffTreeDemo as FileTreeDemo };
export default FileDiffTreeDemo;
