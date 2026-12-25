'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

interface SnowCapProps {
  variant?: 'pill' | 'button';
  className?: string;
}

/**
 * Natural, fluffy snow cap that rests flush along the top edge of navbar pills and buttons.
 */
export function SnowCap({ variant = 'pill', className }: SnowCapProps) {
  const uid = useId().replace(/:/g, '');
  const isPill = variant === 'pill';

  return (
    <svg
      viewBox="0 0 120 16"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_1.5px_1.5px_rgba(15,23,42,0.22)]',
        isPill ? '-top-[7px] h-[8.5px] w-[72%]' : '-top-[7px] h-[8.5px] w-[82%]',
        className
      )}
    >
      <defs>
        <linearGradient id={`${uid}-snow`} x1="60" y1="1" x2="60" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#EFF6FD" />
          <stop offset="1" stopColor="#CFE0F4" />
        </linearGradient>
      </defs>
      {/* Crisp white top crust with natural rounded ends resting flush on the top edge */}
      <path
        d="M4 15 C6 10.5, 13 6.5, 22 6.2 C29 3.0, 38 2.2, 46 4.4 C53 2.4, 62 2.6, 69 4.6 C76 2.6, 85 3.0, 92 5.2 C101 5.0, 111 8.5, 116 15 C116 15.6, 113 15.8, 108 15.8 L12 15.8 C7 15.8, 4 15.6, 4 15 Z"
        fill="#FFFFFF"
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      {/* Soft icy-blue shaded lower drift */}
      <path
        d="M7 14.8 C10 11.2, 16 8.0, 24 7.8 C31 5.0, 39 4.4, 46 6.2 C53 4.5, 61 4.6, 68 6.4 C75 4.6, 83 5.0, 90 6.8 C98 6.6, 107 9.6, 113 14.8 C113 15.3, 110 15.5, 106 15.5 L14 15.5 C10 15.5, 7 15.3, 7 14.8 Z"
        fill={`url(#${uid}-snow)`}
      />
    </svg>
  );
}
