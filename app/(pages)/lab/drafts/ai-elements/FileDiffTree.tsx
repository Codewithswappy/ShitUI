'use client';

import React, { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  FileCode2,
  Folder,
  FolderOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.28, bounce: 0 } as const;

export type FileDiffStatus = 'added' | 'modified' | 'deleted';

export interface FileTreeNode {
  id: string;
  name: string;
  path?: string;
  type: 'folder' | 'file';
  status?: FileDiffStatus;
  additions?: number;
  deletions?: number;
  children?: FileTreeNode[];
}

/* -------------------------------------------------------------------------- */
/* FileTree Context                                                           */
/* -------------------------------------------------------------------------- */

interface FileTreeCtxValue {
  treeId: string;
  selectedPath?: string;
  onSelect?: (path: string, node?: FileTreeNode) => void;
  expandedPaths: Set<string>;
  toggleExpanded: (path: string) => void;
  controlledExpand: boolean;
}

const FileTreeCtx = createContext<FileTreeCtxValue | null>(null);

function useFileTreeCtx() {
  const ctx = useContext(FileTreeCtx);
  if (!ctx) throw new Error('FileTree subcomponents must be used inside <FileTree>');
  return ctx;
}

function collectFolderPaths(nodes: readonly FileTreeNode[]): string[] {
  const paths: string[] = [];
  for (const n of nodes) {
    if (n.type === 'folder') {
      paths.push(n.path ?? n.id);
      if (n.children) paths.push(...collectFolderPaths(n.children));
    }
  }
  return paths;
}

export interface FileTreeProps {
  nodes?: FileTreeNode[];
  selectedId?: string;
  selectedPath?: string;
  expandedPaths?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (paths: string[]) => void;
  onSelect?: (nodeOrPath: any) => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Displays changed files and folders as a collapsible tree with keyboard arrow navigation,
 * gliding selection highlight, diff counts, and ResizeObserver-measured folder transitions.
 */
export function FileTree({
  nodes,
  selectedId,
  selectedPath,
  expandedPaths: controlledExpanded,
  defaultExpanded,
  onExpandedChange,
  onSelect,
  children,
  className,
}: FileTreeProps) {
  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(() => {
    if (defaultExpanded) return new Set(defaultExpanded);
    return new Set(nodes ? collectFolderPaths(nodes) : []);
  });
  const treeRef = useRef<HTMLDivElement>(null);
  const treeId = useId();

  const expandedSet = controlledExpanded ? new Set(controlledExpanded) : internalExpanded;
  const activeSelection = selectedPath ?? selectedId;

  const toggleExpanded = (path: string) => {
    const next = new Set(expandedSet);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    if (!controlledExpanded) setInternalExpanded(next);
    onExpandedChange?.([...next]);
  };

  const handleSelect = (path: string, node?: FileTreeNode) => {
    if (!onSelect) return;
    if (node) onSelect(node);
    else onSelect(path);
  };

  const handleTreeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(
      treeRef.current?.querySelectorAll<HTMLButtonElement>('button[data-tree-row="true"]') ?? []
    ).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;

    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIdx === -1) return;

    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowDown'
        ? (currentIdx + 1) % items.length
        : (currentIdx - 1 + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  return (
    <FileTreeCtx.Provider
      value={{
        treeId,
        selectedPath: activeSelection,
        onSelect: handleSelect,
        expandedPaths: expandedSet,
        toggleExpanded,
        controlledExpand: Boolean(controlledExpanded || defaultExpanded || nodes),
      }}
    >
      <div
        ref={treeRef}
        role="tree"
        aria-label="Changed files"
        onKeyDown={handleTreeKeyDown}
        className={cn('w-full max-w-sm space-y-0.5 text-xs', className)}
      >
        {children ??
          nodes?.map((node) => <FileTreeRecursiveNode key={node.id} node={node} />)}
      </div>
    </FileTreeCtx.Provider>
  );
}

function FileTreeRecursiveNode({ node }: { node: FileTreeNode }) {
  const nodePath = node.path ?? node.id;

  if (node.type === 'folder') {
    return (
      <FileTreeFolder path={nodePath} name={node.name} defaultExpanded>
        {node.children?.map((child) => (
          <FileTreeRecursiveNode key={child.id} node={child} />
        ))}
      </FileTreeFolder>
    );
  }

  return (
    <FileTreeFile
      path={nodePath}
      name={node.name}
      status={node.status}
      additions={node.additions}
      deletions={node.deletions}
      node={node}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Composable Parts (Collapsible Folder + Button File + Actions)              */
/* -------------------------------------------------------------------------- */

export interface FileTreeFolderProps {
  path: string;
  name: string;
  defaultExpanded?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function FileTreeFolder({
  path,
  name,
  defaultExpanded = true,
  children,
  className,
}: FileTreeFolderProps) {
  const { expandedPaths, toggleExpanded, controlledExpand } = useFileTreeCtx();
  const [localExpanded, setLocalExpanded] = useState(defaultExpanded);
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId();
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  const isOpen = controlledExpand ? expandedPaths.has(path) : localExpanded;

  const handleToggle = () => {
    if (controlledExpand) toggleExpanded(path);
    else setLocalExpanded((v) => !v);
  };

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => setMeasuredHeight(el.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, children]);

  return (
    <div role="treeitem" aria-expanded={isOpen} className={cn('w-full', className)}>
      <button
        id={`${baseId}-trigger`}
        type="button"
        data-tree-row="true"
        aria-expanded={isOpen}
        aria-controls={`${baseId}-content`}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && !isOpen) {
            e.preventDefault();
            handleToggle();
          } else if (e.key === 'ArrowLeft' && isOpen) {
            e.preventDefault();
            handleToggle();
          }
        }}
        className={cn(
          'group/folder flex min-h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-left text-xs font-normal sm:min-h-7',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'hover:bg-foreground/[0.035] active:scale-[0.985] dark:hover:bg-foreground/[0.06]',
          'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
        )}
      >
        <motion.span
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
          className="text-muted-foreground/70 group-hover/folder:text-foreground inline-flex shrink-0 items-center transition-colors duration-150"
          aria-hidden="true"
        >
          <ChevronRight className="h-3 w-3 stroke-[1.8]" />
        </motion.span>

        <FileTreeIcon>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={isOpen ? 'open' : 'closed'}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="inline-flex items-center"
            >
              {isOpen ? (
                <FolderOpen className="h-3.5 w-3.5 stroke-[1.6] text-sky-600 dark:text-sky-400" />
              ) : (
                <Folder className="h-3.5 w-3.5 stroke-[1.6] text-sky-600 dark:text-sky-400" />
              )}
            </motion.span>
          </AnimatePresence>
        </FileTreeIcon>

        <FileTreeName>{name}</FileTreeName>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`${baseId}-content`}
            role="group"
            aria-labelledby={`${baseId}-trigger`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { height: 0, opacity: 0, filter: 'blur(2px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { height: measuredHeight || 'auto', opacity: 1, filter: 'blur(0px)' }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    height: 0,
                    opacity: 0,
                    filter: 'blur(2px)',
                    transition: {
                      height: { duration: 0.18, ease: EASE_OUT },
                      opacity: { duration: 0.13, ease: EASE_OUT },
                    },
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.1 }
                : {
                    height: SPRING_SNAPPY,
                    opacity: { duration: 0.16, ease: EASE_OUT },
                    filter: { duration: 0.16, ease: EASE_OUT },
                  }
            }
            className="overflow-hidden"
          >
            <div
              ref={innerRef}
              className="border-border/65 ml-3.5 flex flex-col gap-0.5 border-l py-0.5 pl-2.5"
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const STATUS_META: Record<FileDiffStatus, { letter: string; label: string; cls: string }> = {
  added: {
    letter: 'A',
    label: 'Added',
    cls: 'text-emerald-600 dark:text-emerald-400',
  },
  modified: {
    letter: 'M',
    label: 'Modified',
    cls: 'text-amber-600 dark:text-amber-400',
  },
  deleted: {
    letter: 'D',
    label: 'Deleted',
    cls: 'text-rose-600 dark:text-rose-400',
  },
};

export interface FileTreeFileProps {
  path: string;
  name: string;
  icon?: React.ReactNode;
  status?: FileDiffStatus;
  additions?: number;
  deletions?: number;
  node?: FileTreeNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function FileTreeFile({
  path,
  name,
  icon,
  status,
  additions,
  deletions,
  node,
  actions,
  children,
  className,
}: FileTreeFileProps) {
  const { treeId, selectedPath, onSelect } = useFileTreeCtx();
  const prefersReducedMotion = useReducedMotion();
  const isSelected = selectedPath === path || (node && selectedPath === node.id);
  const statusMeta = status ? STATUS_META[status] : null;
  const isDeleted = status === 'deleted';

  return (
    <div
      role="treeitem"
      aria-selected={isSelected}
      className={cn('group/file flex w-full items-center gap-1', className)}
    >
      <button
        type="button"
        data-tree-row="true"
        onClick={() => onSelect?.(path, node)}
        className={cn(
          'relative flex min-h-8 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs font-normal sm:min-h-7',
          '[-webkit-tap-highlight-color:transparent]',
          'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
          !isSelected && 'hover:bg-foreground/[0.035] dark:hover:bg-foreground/[0.06]',
          'active:scale-[0.985]',
          'focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none'
        )}
      >
        {isSelected && (
          <motion.span
            layoutId={`file-tree-active-${treeId}`}
            transition={prefersReducedMotion ? { duration: 0 } : SPRING_SNAPPY}
            className="bg-foreground/[0.06] dark:bg-foreground/[0.09] pointer-events-none absolute inset-0 rounded-lg"
            aria-hidden="true"
          />
        )}

        <span className="relative z-10 flex min-w-0 items-center gap-1.5">
          {children ?? (
            <>
              <FileTreeIcon>
                {icon ?? (
                  <FileCode2 className="text-muted-foreground h-3.5 w-3.5 stroke-[1.6] transition-transform duration-150 group-hover/file:scale-105" />
                )}
              </FileTreeIcon>
              <span className="relative inline-block min-w-0 truncate">
                <FileTreeName className={isDeleted ? 'text-muted-foreground/80' : undefined}>
                  {name}
                </FileTreeName>
                {isDeleted && (
                  <span
                    aria-hidden="true"
                    className="bg-muted-foreground/60 pointer-events-none absolute inset-x-0 top-[54%] h-[1px]"
                  />
                )}
              </span>
            </>
          )}
        </span>

        {(additions !== undefined || deletions !== undefined || statusMeta) && (
          <span className="relative z-10 inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] tabular-nums">
            {additions !== undefined && additions > 0 && (
              <span className="text-emerald-600/85 dark:text-emerald-400/85">+{additions}</span>
            )}
            {deletions !== undefined && deletions > 0 && (
              <span className="text-rose-600/85 dark:text-rose-400/85">-{deletions}</span>
            )}
            {statusMeta && (
              <span
                aria-label={statusMeta.label}
                title={statusMeta.label}
                className={cn('font-medium uppercase', statusMeta.cls)}
              >
                {statusMeta.letter}
              </span>
            )}
          </span>
        )}
      </button>

      {actions && <FileTreeActions>{actions}</FileTreeActions>}
    </div>
  );
}

export function FileTreeIcon({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex shrink-0 items-center', className)} aria-hidden="true">
      {children}
    </span>
  );
}

export function FileTreeName({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn('text-foreground/90 min-w-0 truncate', className)}>{children}</span>;
}

export function FileTreeActions({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/file:opacity-100 focus-within:opacity-100 [@media(pointer:coarse)]:opacity-100',
        className
      )}
    >
      {children}
    </div>
  );
}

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

export default function FileTreeDemo() {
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
