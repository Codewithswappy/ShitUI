'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { IconCheck, IconChevronUp, IconX, IconBolt } from '@tabler/icons-react';

export interface StatusTask {
  id: string;
  label: string;
  done: boolean;
  tag?: string;
}

export interface BentoStatusPillProps {
  initialTasks?: StatusTask[];
  environmentLabel?: string;
  latencyText?: string;
  uptimeText?: string;
  onTaskToggle?: (task: StatusTask) => void;
  onAutoSyncChange?: (enabled: boolean) => void;
  className?: string;
}

const DEFAULT_TASKS: StatusTask[] = [
  { id: 't1', label: 'Build edge registry bundles', done: true, tag: 'CI' },
  { id: 't2', label: 'Verify spring physics presets', done: false, tag: 'UI' },
  { id: 't3', label: 'Sync production CDN cache', done: false, tag: 'Edge' },
];

export function BentoStatusPill({
  initialTasks = DEFAULT_TASKS,
  environmentLabel = 'Production',
  latencyText = '18ms',
  uptimeText = '99.98%',
  onTaskToggle,
  onAutoSyncChange,
  className,
}: BentoStatusPillProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tasks, setTasks] = useState<StatusTask[]>(initialTasks);
  const [autoSync, setAutoSync] = useState(true);
  const [announcement, setAnnouncement] = useState('');

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const prefersReducedMotion = useReducedMotion();

  const remainingCount = tasks.filter((t) => !t.done).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setTimeout(() => triggerRef.current?.focus(), 20);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const updated = { ...t, done: !t.done };
        onTaskToggle?.(updated);
        setAnnouncement(`${updated.label} marked ${updated.done ? 'complete' : 'incomplete'}`);
        return updated;
      })
    );
  };

  const toggleAutoSync = () => {
    setAutoSync((prev) => {
      const next = !prev;
      onAutoSyncChange?.(next);
      setAnnouncement(`Auto-sync ${next ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const pillSpring = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 };

  return (
    <div
      ref={wrapperRef}
      className={cn('relative inline-flex flex-col items-center select-none', className)}
    >
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      <motion.div
        animate={{
          width: isOpen ? 304 : 192,
          height: isOpen ? 246 : 40,
          borderRadius: isOpen ? 20 : 999,
        }}
        transition={pillSpring}
        className={cn(
          'relative overflow-hidden border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900',
          'shadow-[inset_0_1px_1.5px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.08)]',
          'shadow-xl shadow-black/[0.05] dark:shadow-black/40'
        )}
      >
        <AnimatePresence initial={false}>
          {!isOpen ? (
            <motion.button
              ref={triggerRef}
              key="pill-trigger"
              type="button"
              onClick={() => setIsOpen(true)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
              aria-expanded={false}
              aria-controls={`${id}-panel`}
              aria-label={`System status: ${
                remainingCount === 0
                  ? 'All tasks complete'
                  : `${remainingCount} active ${remainingCount === 1 ? 'task' : 'tasks'}`
              }. Activate to expand.`}
              className="absolute inset-0 flex h-[40px] w-[192px] cursor-pointer items-center justify-between rounded-full px-3.5 text-xs font-medium text-neutral-800 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900 focus-visible:outline-none dark:text-neutral-200 dark:focus-visible:ring-white"
            >
              <span className="flex items-center gap-2">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {!prefersReducedMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  )}
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                </span>
                <span className="truncate">
                  {remainingCount === 0
                    ? 'All tasks complete'
                    : `${remainingCount} Active ${remainingCount === 1 ? 'Task' : 'Tasks'}`}
                </span>
              </span>
              <IconChevronUp
                className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400"
                aria-hidden="true"
              />
            </motion.button>
          ) : (
            <motion.div
              id={`${id}-panel`}
              role="region"
              aria-label={`${environmentLabel} status details`}
              key="bento-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
              className="absolute inset-0 flex h-[246px] w-[304px] flex-col justify-between p-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                  </span>
                  <span className="text-xs font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
                    {environmentLabel}
                  </span>
                  <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                    {latencyText}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setTimeout(() => triggerRef.current?.focus(), 20);
                  }}
                  aria-label="Collapse status bento"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
                >
                  <IconX className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                </button>
              </div>

              {/* Task list */}
              <div className="my-1.5 flex flex-col gap-1" role="group" aria-label="Deployment tasks">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    onClick={() => toggleTask(task.id)}
                    className="flex min-h-[30px] cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left transition-colors hover:bg-neutral-100/80 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:hover:bg-neutral-800/70 dark:focus-visible:ring-white"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                          task.done
                            ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900'
                            : 'border-neutral-400 bg-white dark:border-neutral-600 dark:bg-neutral-900'
                        )}
                      >
                        {task.done && <IconCheck className="h-2.5 w-2.5 stroke-[3]" />}
                      </span>
                      <span
                        className={cn(
                          'truncate text-[11.5px] transition-colors',
                          task.done
                            ? 'text-neutral-600 line-through dark:text-neutral-400'
                            : 'font-medium text-neutral-900 dark:text-neutral-100'
                        )}
                      >
                        {task.label}
                      </span>
                    </div>
                    {task.tag && (
                      <span className="ml-2 shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                        {task.tag}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Mini Bento Footer */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoSync}
                  aria-label="Toggle auto-sync"
                  onClick={toggleAutoSync}
                  className="flex min-h-[36px] cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 py-2 transition-colors hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:outline-none dark:border-neutral-800 dark:bg-neutral-800/50 dark:hover:bg-neutral-800 dark:focus-visible:ring-white"
                >
                  <div className="flex items-center gap-1.5">
                    <IconBolt
                      className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
                      Auto-sync
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className={cn(
                      'relative h-4 w-7 rounded-full transition-colors',
                      autoSync ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-neutral-400 dark:bg-neutral-600'
                    )}
                  >
                    <motion.span
                      animate={{ x: autoSync ? 13 : 2 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 450, damping: 28 }
                      }
                      className="absolute top-[2px] left-0 h-3 w-3 rounded-full bg-white shadow-xs"
                    />
                  </div>
                </button>

                <div className="flex min-h-[36px] items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 py-2 dark:border-neutral-800 dark:bg-neutral-800/50">
                  <span className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    Uptime
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-neutral-900 dark:text-neutral-100">
                    {uptimeText}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function BentoStatusPillDemo() {
  return (
    <div className="flex min-h-[360px] w-full items-center justify-center p-6">
      <BentoStatusPill />
    </div>
  );
}
