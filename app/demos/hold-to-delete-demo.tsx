'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  IconCheck,
  IconCloudUpload,
  IconRotateClockwise,
} from '@tabler/icons-react';
import {
  HoldToDelete,
  type HoldToDeleteHandle,
} from '@/components/ui/components/hold-to-delete';

function UndoButton({
  visible,
  onClick,
  reducedMotion,
}: {
  visible: boolean;
  onClick: () => void;
  reducedMotion: boolean | null;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{
            opacity: 0,
            x: reducedMotion ? 0 : -6,
            scale: reducedMotion ? 1 : 0.88,
          }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{
            opacity: 0,
            x: reducedMotion ? 0 : -6,
            scale: reducedMotion ? 1 : 0.88,
          }}
          whileTap={reducedMotion ? undefined : { scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 400, damping: 26 }}
          onClick={onClick}
          aria-label="Undo action"
          className="group absolute left-full ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-700/70 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-neutral-300/70 dark:focus-visible:ring-offset-neutral-950"
        >
          <IconRotateClockwise
            className="h-3.5 w-3.5 stroke-[2] transition-transform duration-300 ease-out group-hover:-rotate-45"
            aria-hidden="true"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function HoldToDeleteDemo() {
  const dangerRef = useRef<HoldToDeleteHandle>(null);
  const confirmRef = useRef<HoldToDeleteHandle>(null);
  const customRef = useRef<HoldToDeleteHandle>(null);

  const [dangerDone, setDangerDone] = useState(false);
  const [confirmDone, setConfirmDone] = useState(false);
  const [customDone, setCustomDone] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement) return;
      e.preventDefault();
      if (!e.repeat) dangerRef.current?.start();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.code !== 'Space') return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement) return;
      e.preventDefault();
      dangerRef.current?.cancel();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4 py-6 sm:py-10">
      <div className="flex flex-col items-center gap-3">
        <div className="relative inline-flex items-center">
          <HoldToDelete
            ref={dangerRef}
            variant="danger"
            onConfirm={() => setDangerDone(true)}
            onReset={() => setDangerDone(false)}
          />
          <UndoButton
            visible={dangerDone}
            reducedMotion={prefersReducedMotion}
            onClick={() => {
              setDangerDone(false);
              dangerRef.current?.reset();
            }}
          />
        </div>

        <div className="relative inline-flex items-center">
          <HoldToDelete
            ref={confirmRef}
            variant="confirm"
            label="Hold to confirm"
            holdingLabel="Confirming..."
            confirmedLabel="Confirmed"
            icon={<IconCheck className="h-3.5 w-3.5 stroke-[2]" />}
            onConfirm={() => setConfirmDone(true)}
            onReset={() => setConfirmDone(false)}
          />
          <UndoButton
            visible={confirmDone}
            reducedMotion={prefersReducedMotion}
            onClick={() => {
              setConfirmDone(false);
              confirmRef.current?.reset();
            }}
          />
        </div>

        <div className="relative inline-flex items-center">
          <HoldToDelete
            ref={customRef}
            variant="neutral"
            waveColor="#3A7BFF"
            label="Hold to publish"
            holdingLabel="Publishing..."
            confirmedLabel="Published"
            icon={<IconCloudUpload className="h-3.5 w-3.5 stroke-[2]" />}
            className="border-[#3A7BFF]/60 text-[#3A7BFF] hover:border-[#3A7BFF] dark:border-[#3A7BFF]/60 dark:text-[#6094FF]"
            confirmedClassName="border-[#3A7BFF]/45 bg-[#3A7BFF]/10 text-[#3A7BFF] dark:border-[#3A7BFF]/45 dark:bg-[#3A7BFF]/15 dark:text-[#6094FF]"
            onConfirm={() => setCustomDone(true)}
            onReset={() => setCustomDone(false)}
          />
          <UndoButton
            visible={customDone}
            reducedMotion={prefersReducedMotion}
            onClick={() => {
              setCustomDone(false);
              customRef.current?.reset();
            }}
          />
        </div>
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Press and hold (or hold Space) to delete.
      </p>
    </div>
  );
}
