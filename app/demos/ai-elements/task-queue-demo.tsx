'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Queue, type QueueItem } from '@/components/ui/ai-elements/task-queue';

/* -------------------------------------------------------------------------- */
/* Lab Showcase (Sequential Agent Queue + Strikethrough + Shimmer)            */
/* -------------------------------------------------------------------------- */

const INITIAL_TODOS: QueueItem[] = [
  { id: '1', label: 'Add a changeset', status: 'in_progress' },
  { id: '2', label: 'Update the registry snapshots', status: 'pending' },
  { id: '3', label: 'Add tests for the combobox', status: 'pending' },
  {
    id: '4',
    label: 'Fix the focus ring on the select trigger',
    status: 'pending',
    description: 'It is clipped by overflow-hidden on the field.',
  },
];

export function TaskQueueDemo() {
  const [items, setItems] = useState<QueueItem[]>(INITIAL_TODOS);
  const [step, setStep] = useState(0);

  // Sequential progression: start with all 4 in To do, then complete 1 -> 2 -> 3 -> 4.
  useEffect(() => {
    const activeOrder = ['1', '2', '3', '4'];
    if (step >= activeOrder.length) return;

    const currentId = activeOrder[step];
    const nextId = activeOrder[step + 1];

    const timer = setTimeout(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id === currentId) return { ...item, status: 'completed' };
          if (nextId && item.id === nextId) return { ...item, status: 'in_progress' };
          return item;
        })
      );
      setStep((s) => s + 1);
    }, 1050);

    return () => clearTimeout(timer);
  }, [step]);

  const replay = () => {
    setItems(INITIAL_TODOS);
    setStep(0);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 p-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-[11px] font-medium">
          {step < 4 ? 'Agent working through queue…' : 'All tasks completed'}
        </span>
        <button
          type="button"
          onClick={replay}
          className="group/replay text-muted-foreground hover:bg-foreground/[0.035] hover:text-foreground focus-visible:ring-ring dark:hover:bg-foreground/[0.06] inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[10.5px] font-medium transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <RotateCcw
            className="h-3 w-3 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/replay:-rotate-45"
            aria-hidden="true"
          />
          <span>Replay</span>
        </button>
      </div>

      <Queue items={items} streaming={step < 4} />
    </div>
  );
}

export { TaskQueueDemo as QueueDemo };
export default TaskQueueDemo;
