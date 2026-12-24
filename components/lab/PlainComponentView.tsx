'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { LAB_DRAFTS } from './registry';
import Link from 'next/link';

export function PlainComponentView() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const draft = LAB_DRAFTS.find((d) => d.id === id) || LAB_DRAFTS[0];

  if (!draft) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-neutral-100 dark:bg-neutral-900">
        <h1 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200">
          Component Not Found
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          No lab draft was found matching ID: <code className="font-mono">{id}</code>
        </p>
        <Link
          href="/lab"
          className="mt-4 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white shadow-pill-glow"
        >
          Return to Lab
        </Link>
      </div>
    );
  }

  const ComponentToRender = draft.component;
  const isFullViewport = draft.id === 'special-drop';

  return (
    <div
      className={
        isFullViewport
          ? 'relative flex h-dvh w-full flex-col overflow-hidden bg-background'
          : 'relative flex min-h-screen w-full flex-col items-center justify-center bg-neutral-100 p-6 transition-colors duration-200 dark:bg-neutral-900 sm:p-12'
      }
    >
      {/* 100% Plain isolated render of the component without any extra tools */}
      <ComponentToRender />
    </div>
  );
}
