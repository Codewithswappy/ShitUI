'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Terminal, ChevronRight, X } from 'lucide-react';
import { Trace, TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent, TraceLine, TraceIcon, TraceTitle, type TraceStatus } from '@/components/ui/ai-elements/activity-trace';
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/ai-elements/code-block';
import { Confirmation, ConfirmationRequest, ConfirmationTitle, ConfirmationActions, ConfirmationAction } from '@/components/ui/ai-elements/action-confirmation';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export type ToolStatus = 'running' | 'success' | 'error' | 'approval';

export type ToolPartState =
  | 'input-streaming'
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-error'
  | 'output-denied';

export interface ToolCallProps {
  name: string;
  title?: string;
  status?: ToolStatus;
  partState?: ToolPartState;
  isStreaming?: boolean;
  isClientTool?: boolean;
  approved?: boolean;
  durationMs?: number;
  input?: Record<string, unknown> | string;
  output?: Record<string, unknown> | string;
  errorText?: string;
  defaultOpen?: boolean;
  outputDisplay?: 'inline' | 'sheet';
  approvalDescription?: string;
  onApprove?: () => void;
  onDeny?: () => void;
  className?: string;
}

function formatPayload(val: Record<string, unknown> | string) {
  return typeof val === 'string' ? val : JSON.stringify(val, null, 2);
}

function resolveFromPartState(
  partState: ToolPartState,
  name: string,
  opts: { isStreaming: boolean; isClientTool: boolean; approved?: boolean }
): { status: ToolStatus; defaultTitle: string } {
  switch (partState) {
    case 'input-streaming':
    case 'input-available':
      if (opts.isStreaming || opts.isClientTool) {
        return { status: 'running', defaultTitle: `Running ${name}` };
      }
      return { status: 'error', defaultTitle: `Failed to run ${name}` };
    case 'approval-requested':
      return { status: 'approval', defaultTitle: `Run ${name}?` };
    case 'approval-responded':
      return opts.approved
        ? { status: 'running', defaultTitle: `Running ${name}` }
        : { status: 'success', defaultTitle: `Denied ${name}` };
    case 'output-available':
      return { status: 'success', defaultTitle: `Ran ${name}` };
    case 'output-error':
      return { status: 'error', defaultTitle: `Failed to run ${name}` };
    case 'output-denied':
      return { status: 'success', defaultTitle: `Denied ${name}` };
  }
}

function mapStatus(status: ToolStatus): TraceStatus {
  if (status === 'running') return 'running';
  if (status === 'error') return 'error';
  if (status === 'approval') return 'pending';
  return 'complete';
}

const STATUS_SR_LABEL: Record<ToolStatus, string> = {
  running: 'Running',
  success: 'Completed',
  error: 'Failed',
  approval: 'Waiting for approval',
};

export function ToolCall({
  name,
  title,
  status: propStatus,
  partState,
  isStreaming = true,
  isClientTool = false,
  approved,
  durationMs,
  input,
  output,
  errorText,
  defaultOpen = false,
  outputDisplay = 'inline',
  approvalDescription = 'This action runs in the workspace.',
  onApprove,
  onDeny,
  className,
}: ToolCallProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sheetOpen, setSheetOpen] = useState(false);

  const resolved = partState
    ? resolveFromPartState(partState, name, { isStreaming, isClientTool, approved })
    : { status: propStatus ?? 'success', defaultTitle: name };

  const status = resolved.status;
  const label = title ?? resolved.defaultTitle;
  const traceStatus = mapStatus(status);
  const hasDetails = Boolean(input || output || errorText);
  const showLabeledBlocks = Boolean(input && (output || errorText));
  const inputText = input ? formatPayload(input) : '';
  const outputText = output ? formatPayload(output) : '';

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen]);

  const labelContent = (
    <span className="inline-flex items-center gap-2">
      <span className="sr-only">{STATUS_SR_LABEL[status]}: </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={`${status}-${label}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
          transition={{ duration: 0.14, ease: EASE_OUT }}
          className="inline-block"
        >
          {label}
        </motion.span>
      </AnimatePresence>
      {durationMs !== undefined && status !== 'running' && (
        <span className="text-muted-foreground/70 text-[10px] tabular-nums">{durationMs}ms</span>
      )}
    </span>
  );

  const iconNode = (
    <TraceIcon className={cn(status === 'error' && 'text-rose-600 dark:text-rose-400')}>
      <Terminal className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
    </TraceIcon>
  );

  if (status === 'approval') {
    return (
      <Confirmation state="approval-requested" className={className}>
        <ConfirmationRequest>
          <ConfirmationTitle description={approvalDescription}>{label}</ConfirmationTitle>
          {(onApprove || onDeny) && (
            <ConfirmationActions>
              {onDeny && (
                <ConfirmationAction variant="outline" onClick={onDeny}>
                  Deny
                </ConfirmationAction>
              )}
              {onApprove && (
                <ConfirmationAction variant="primary" onClick={onApprove}>
                  Approve
                </ConfirmationAction>
              )}
            </ConfirmationActions>
          )}
        </ConfirmationRequest>
      </Confirmation>
    );
  }

  if (!hasDetails || status === 'running') {
    return (
      <Trace className={className}>
        <TraceLine status={traceStatus}>
          {iconNode}
          <TraceTitle>{labelContent}</TraceTitle>
        </TraceLine>
      </Trace>
    );
  }

  const blockWidthClass = 'w-full rounded-lg';

  const codeContent = (
    <>
      {input && (
        <CodeBlock size="sm" className={blockWidthClass}>
          {showLabeledBlocks && (
            <CodeBlockHeader>
              <CodeBlockTitle>Input</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={inputText} />
              </CodeBlockActions>
            </CodeBlockHeader>
          )}
          <CodeBlockContent>{inputText}</CodeBlockContent>
        </CodeBlock>
      )}
      {output && (
        <CodeBlock size="sm" className={blockWidthClass}>
          {showLabeledBlocks && (
            <CodeBlockHeader>
              <CodeBlockTitle>Output</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={outputText} />
              </CodeBlockActions>
            </CodeBlockHeader>
          )}
          <CodeBlockContent highlight={false}>{outputText}</CodeBlockContent>
        </CodeBlock>
      )}
      {errorText && (
        <CodeBlock size="sm" variant="destructive" className={blockWidthClass}>
          {showLabeledBlocks && (
            <CodeBlockHeader>
              <CodeBlockTitle>Error</CodeBlockTitle>
            </CodeBlockHeader>
          )}
          <CodeBlockContent highlight={false} className="text-rose-600 dark:text-rose-400">
            {errorText}
          </CodeBlockContent>
        </CodeBlock>
      )}
    </>
  );

  if (outputDisplay === 'sheet') {
    return (
      <>
        <Trace className={className}>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            className="group hover:bg-muted/50 focus-visible:ring-ring focus-visible:ring-offset-background -mx-1.5 inline-flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.985] sm:min-h-7"
          >
            <TraceLine status={traceStatus}>
              {iconNode}
              <TraceTitle>{labelContent}</TraceTitle>
            </TraceLine>
            <ChevronRight
              className="text-muted-foreground/70 group-hover:text-foreground h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </Trace>

        <AnimatePresence>
          {sheetOpen && (
            <div className="fixed inset-0 z-50 flex justify-end">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                onClick={() => setSheetOpen(false)}
                className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
                aria-hidden="true"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${label} output`}
                initial={prefersReducedMotion ? false : { x: '100%' }}
                animate={{ x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-border/75 bg-background p-3.5 shadow-lg overscroll-contain"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Terminal
                      className="text-muted-foreground h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-foreground truncate text-xs font-medium">{label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    aria-label="Close output sheet"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground [-webkit-tap-highlight-color:transparent] transition-colors duration-150 hover:bg-muted hover:text-foreground active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto overscroll-contain">
                  {codeContent}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <Trace className={cn('w-full', className)}>
      <TraceCollapsible defaultExpanded={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={traceStatus}>
            {iconNode}
            <TraceTitle>{labelContent}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted className="space-y-2 pt-1.5">
          {codeContent}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

interface DemoStep {
  id: string;
  runningTitle: string;
  doneTitle: string;
  status: ToolStatus;
  output?: string;
  errorText?: string;
}
