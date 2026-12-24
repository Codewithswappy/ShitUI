'use client';

import React, { useId, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ChristmasLogoProps {
  size?: number;
  className?: string;
}

interface FallingFlake {
  id: number;
  startX: number;
  startY: number;
  fallY: number;
  driftX: number;
  size: number;
  rotate: number;
  duration: number;
  delay: number;
}

const GLACIER_FLAKES = [
  // Left side falling flakes
  { startX: -26, startY: -10, fallY: 72, driftX: -7, size: 12, rotate: 85, duration: 1.7, delay: 0 },
  { startX: -20, startY: -2, fallY: 80, driftX: 6, size: 10, rotate: -70, duration: 1.85, delay: 0.1 },
  { startX: -30, startY: 4, fallY: 68, driftX: -5, size: 9, rotate: 60, duration: 1.6, delay: 0.2 },
  // Right side falling flakes
  { startX: 22, startY: -12, fallY: 76, driftX: 7, size: 13, rotate: -95, duration: 1.75, delay: 0.05 },
  { startX: 28, startY: -2, fallY: 84, driftX: -6, size: 11, rotate: 105, duration: 1.9, delay: 0.14 },
  { startX: 19, startY: 6, fallY: 66, driftX: 5, size: 9, rotate: -55, duration: 1.65, delay: 0.24 },
];

function GlacierSnowflake({ size }: { size: number }) {
  const uid = useId().replace(/:/g, '');
  const armAngles = [0, 60, 120, 180, 240, 300];

  return (
    <svg
      width={size}
      height={size}
      viewBox="-18 -18 36 36"
      fill="none"
      className="drop-shadow-[0_0_3px_rgba(186,230,253,0.9)]"
    >
      <defs>
        <radialGradient id={`${uid}-ice`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#93C5FD" />
        </radialGradient>
      </defs>
      <g stroke={`url(#${uid}-ice)`} strokeLinecap="round" strokeLinejoin="round">
        {armAngles.map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            {/* Main crystalline spine */}
            <path d="M0 0V-14.5" strokeWidth="1.35" />
            {/* Outer dendritic branches */}
            <path d="M0 -10.5L-3.2 -13.2M0 -10.5L3.2 -13.2" strokeWidth="1.05" />
            {/* Middle dendritic branches */}
            <path d="M0 -7.2L-3.8 -10.1M0 -7.2L3.8 -10.1" strokeWidth="1.05" />
            {/* Inner crystalline barbs */}
            <path d="M0 -4.2L-2.1 -6.0M0 -4.2L2.1 -6.0" strokeWidth="0.95" />
          </g>
        ))}
      </g>
      <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

export function ChristmasLogo({ size = 34, className }: ChristmasLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const [flakes, setFlakes] = useState<FallingFlake[]>([]);

  const triggerHoverSnow = () => {
    if (prefersReducedMotion) return;
    const now = Date.now();
    const next = GLACIER_FLAKES.map((item, idx) => ({
      id: now + idx,
      ...item,
    }));
    setFlakes((curr) => [...curr.slice(-6), ...next]);
    window.setTimeout(() => {
      setFlakes((curr) => curr.filter((f) => f.id < now));
    }, 1850);
  };

  return (
    <div
      className={cn('relative inline-flex items-center justify-center select-none', className)}
      style={{ width: size, height: size }}
      onMouseEnter={triggerHoverSnow}
      aria-label="ShitUI Christmas Logo"
    >
      {/* Realistic Glacier Crystal Snowflakes Falling Downward on Hover */}
      <AnimatePresence>
        {flakes.map((flake) => (
          <motion.span
            key={flake.id}
            initial={{
              opacity: 0,
              x: flake.startX,
              y: flake.startY,
              scale: 0.55,
              rotate: 0,
            }}
            animate={{
              opacity: [0, 0.95, 0.78, 0],
              x: [flake.startX, flake.startX + flake.driftX, flake.startX - flake.driftX * 0.4],
              y: [flake.startY, flake.startY + flake.fallY * 0.48, flake.startY + flake.fallY],
              scale: [0.55, 1, 0.9, 0.7],
              rotate: flake.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: flake.duration,
              delay: flake.delay,
              times: [0, 0.18, 0.72, 1],
              ease: 'easeOut',
            }}
            className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2"
            aria-hidden="true"
          >
            <GlacierSnowflake size={flake.size} />
          </motion.span>
        ))}
      </AnimatePresence>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo/shitlogo-christmas.svg"
        alt=""
        width={Math.round(size * 1.5)}
        height={Math.round(size * 1.5)}
        style={{ height: Math.round(size * 1.5), width: 'auto' }}
        className="pointer-events-none max-w-none -translate-y-0.5 object-contain"
        draggable={false}
      />
    </div>
  );
}

export default ChristmasLogo;
