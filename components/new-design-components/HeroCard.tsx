'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'next-view-transitions';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { DuoPuzzlePiece } from './DuoIcons';

interface HeroCardProps {
  onSurpriseMe?: () => void;
  componentCount?: number;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SNAPPY = { type: 'spring', duration: 0.32, bounce: 0 } as const;

const RIBBON_BURST = [
  { id: 'r1', x: -190, y: -150, rot: -165, color: '#EF4444', w: 18, h: 5 },
  { id: 'r2', x: 195, y: -155, rot: 175, color: '#F59E0B', w: 20, h: 5.5 },
  { id: 'r3', x: -240, y: -25, rot: -115, color: '#10B981', w: 17, h: 5 },
  { id: 'r4', x: 245, y: -20, rot: 125, color: '#EF4444', w: 18, h: 5 },
  { id: 'r5', x: -130, y: -215, rot: -210, color: '#FBBF24', w: 16, h: 4.5 },
  { id: 'r6', x: 135, y: -220, rot: 220, color: '#38BDF8', w: 16, h: 4.5 },
  { id: 'r7', x: -210, y: 115, rot: -75, color: '#F59E0B', w: 18, h: 5 },
  { id: 'r8', x: 215, y: 110, rot: 85, color: '#10B981', w: 18, h: 5 },
  { id: 'r9', x: -95, y: 165, rot: -130, color: '#EC4899', w: 15, h: 4.5 },
  { id: 'r10', x: 105, y: 160, rot: 140, color: '#FBBF24', w: 15, h: 4.5 },
  { id: 'r11', x: -270, y: 55, rot: -195, color: '#38BDF8', w: 16, h: 4.5 },
  { id: 'r12', x: 270, y: 50, rot: 200, color: '#EF4444', w: 16, h: 4.5 },
  { id: 'r13', x: 0, y: -240, rot: 145, color: '#10B981', w: 17, h: 5 },
  { id: 'r14', x: -155, y: -90, rot: -240, color: '#FBBF24', w: 14, h: 4 },
  { id: 'r15', x: 160, y: -85, rot: 250, color: '#EF4444', w: 14, h: 4 },
  { id: 'r16', x: 10, y: 185, rot: 95, color: '#38BDF8', w: 15, h: 4.5 },
];

const SNOW_BURST = [
  { id: 's1', x: -150, y: -180, size: 8, delay: 0 },
  { id: 's2', x: 155, y: -175, size: 7.5, delay: 0.02 },
  { id: 's3', x: 0, y: -225, size: 9, delay: 0.01 },
  { id: 's4', x: -220, y: -60, size: 7, delay: 0.03 },
  { id: 's5', x: 225, y: -65, size: 7, delay: 0.02 },
  { id: 's6', x: -95, y: -135, size: 6, delay: 0.04 },
  { id: 's7', x: 95, y: -140, size: 6, delay: 0.03 },
  { id: 's8', x: -185, y: 70, size: 7.5, delay: 0.05 },
  { id: 's9', x: 190, y: 75, size: 8, delay: 0.04 },
  { id: 's10', x: -55, y: -200, size: 5.5, delay: 0.06 },
  { id: 's11', x: 60, y: -195, size: 5.5, delay: 0.05 },
  { id: 's12', x: -115, y: 135, size: 6.5, delay: 0.06 },
  { id: 's13', x: 120, y: 140, size: 6.5, delay: 0.05 },
  { id: 's14', x: -255, y: 15, size: 6, delay: 0.04 },
  { id: 's15', x: 260, y: 20, size: 6, delay: 0.03 },
  { id: 's16', x: -45, y: 170, size: 7, delay: 0.07 },
  { id: 's17', x: 50, y: 165, size: 7, delay: 0.06 },
  { id: 's18', x: -170, y: -110, size: 5, delay: 0.02 },
  { id: 's19', x: 175, y: -105, size: 5, delay: 0.03 },
  { id: 's20', x: 15, y: -165, size: 6, delay: 0.04 },
];

function RealisticChristmasGiftBox({
  open,
  hovered,
  size = 50,
}: {
  open: boolean;
  hovered: boolean;
  size?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      style={{ width: size, height: size }}
      className="relative inline-flex shrink-0 items-center justify-center select-none"
      animate={
        prefersReducedMotion
          ? undefined
          : open
          ? { scale: 0.96, y: 0, rotate: 0 }
          : hovered
          ? {
              scale: 1.09,
              y: -3,
              rotate: [0, -6, 5, -3, 2, 0],
              transition: {
                scale: { type: 'spring', stiffness: 420, damping: 18 },
                y: { type: 'spring', stiffness: 420, damping: 18 },
                rotate: { duration: 0.55, ease: 'easeInOut' },
              },
            }
          : {
              scale: 1,
              y: [0, -2.5, 0, -1, 0, 0],
              rotate: [0, -3, 3, -1.5, 0, 0],
              transition: {
                duration: 3.4,
                repeat: Infinity,
                repeatDelay: 1.3,
                ease: 'easeInOut',
              },
            }
      }
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="box-front" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#C81E1E" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="box-side" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#661111" />
          </linearGradient>
          <linearGradient id="lid-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
          <linearGradient id="gold-satin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="40%" stopColor="#F5C044" />
            <stop offset="80%" stopColor="#D48E16" />
            <stop offset="100%" stopColor="#9A6008" />
          </linearGradient>
          <linearGradient id="gold-shadow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D99B26" />
            <stop offset="100%" stopColor="#854D0E" />
          </linearGradient>
          <linearGradient id="box-inside" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Warm interior glow visible when lid lifts */}
        <polygon
          points="10,27 32,20 54,27 32,34"
          fill={open ? 'url(#box-inside)' : '#450A0A'}
          opacity={open ? 0.95 : 0.6}
        />

        {/* 3D Box Left/Front Face */}
        <polygon
          points="10,27 32,34 32,56 10,48"
          fill="url(#box-front)"
          stroke="#7F1D1D"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
        {/* 3D Box Right Side Face */}
        <polygon
          points="32,34 54,27 54,48 32,56"
          fill="url(#box-side)"
          stroke="#5C0D0D"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />

        {/* Subtle diagonal Christmas pine stripes on front face */}
        <path
          d="M10 34 L24 38.5 M10 41 L32 48.2"
          stroke="#FCA5A5"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />

        {/* Vertical gold ribbon wrapping front face */}
        <polygon
          points="18.5,29.7 23.5,31.3 23.5,52.9 18.5,51.1"
          fill="url(#gold-satin)"
        />
        {/* Vertical gold ribbon wrapping right face */}
        <polygon
          points="40.5,31.3 45.5,29.7 45.5,51.1 40.5,52.9"
          fill="url(#gold-shadow)"
        />

        {/* 3D Lid + Holly + Satin Bow */}
        <motion.g
          style={{ transformOrigin: '32px 24px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : open
              ? { y: -9, x: -3, rotate: -18 }
              : hovered
              ? { y: -3, rotate: -4 }
              : { y: [0, -1, 0, 0], rotate: 0 }
          }
          transition={
            open || hovered
              ? SPRING_SNAPPY
              : { duration: 3.4, repeat: Infinity, repeatDelay: 1.3, ease: 'easeInOut' }
          }
        >
          {/* Lid Top Face */}
          <polygon
            points="7,23 32,15 57,23 32,31"
            fill="url(#lid-top)"
            stroke="#991B1B"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          {/* Lid Front Lip */}
          <polygon
            points="7,23 32,31 32,36.5 7,28.5"
            fill="url(#box-front)"
            stroke="#7F1D1D"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          {/* Lid Right Lip */}
          <polygon
            points="32,31 57,23 57,28.5 32,36.5"
            fill="url(#box-side)"
            stroke="#5C0D0D"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />

          {/* Crossed gold ribbons on lid top */}
          <polygon points="17.2,19.7 22.4,18.1 46.8,26.3 41.6,27.9" fill="url(#gold-satin)" />
          <polygon points="41.6,18.1 46.8,19.7 22.4,27.9 17.2,26.3" fill="url(#gold-satin)" />
          {/* Ribbon wrapping lid lips */}
          <polygon points="17.2,26.3 22.4,27.9 22.4,33.4 17.2,31.8" fill="url(#gold-satin)" />
          <polygon points="41.6,27.9 46.8,26.3 46.8,31.8 41.6,33.4" fill="url(#gold-shadow)" />

          {/* Christmas Holly leaves & berries under the bow */}
          <path
            d="M27 20 C22 17 19 19 20 22 C22 22.5 25 22 27 20 Z"
            fill="#15803D"
            stroke="#14532D"
            strokeWidth="0.5"
          />
          <path
            d="M37 20 C42 17 45 19 44 22 C42 22.5 39 22 37 20 Z"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="0.5"
          />
          <circle cx="29.5" cy="21" r="1.3" fill="#DC2626" />
          <circle cx="34.5" cy="21" r="1.3" fill="#DC2626" />

          {/* 3D Multi-loop Gold Satin Bow */}
          <path
            d="M31.2 18.8 C25 10.5 17 12.2 19.2 17.6 C20.8 21.4 27 20.4 31.2 18.8 Z"
            fill="url(#gold-satin)"
            stroke="#9A6008"
            strokeWidth="0.6"
          />
          <path
            d="M32.8 18.8 C39 10.5 47 12.2 44.8 17.6 C43.2 21.4 37 20.4 32.8 18.8 Z"
            fill="url(#gold-satin)"
            stroke="#9A6008"
            strokeWidth="0.6"
          />
          {/* Inner bow folds */}
          <path d="M29.8 18.5 C26 16.4 22.8 16.2 21.5 17.4" fill="none" stroke="#9A6008" strokeWidth="0.6" strokeLinecap="round" />
          <path d="M34.2 18.5 C38 16.4 41.2 16.2 42.5 17.4" fill="none" stroke="#9A6008" strokeWidth="0.6" strokeLinecap="round" />
          {/* Bow center knot */}
          <rect
            x="29.2"
            y="16.2"
            width="5.6"
            height="4.8"
            rx="1.8"
            fill="url(#gold-satin)"
            stroke="#9A6008"
            strokeWidth="0.6"
          />
        </motion.g>

        {/* Subtle idle sparkles */}
        {!prefersReducedMotion && !open && (
          <>
            <motion.path
              d="M9 12 L9.9 14.5 L12.4 15.4 L9.9 16.3 L9 18.8 L8.1 16.3 L5.6 15.4 L8.1 14.5 Z"
              fill="#FDE047"
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.75, 1.15, 0.75] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '9px 15.4px' }}
            />
            <motion.path
              d="M55 10 L55.8 12.2 L58 13 L55.8 13.8 L55 16 L54.2 13.8 L52 13 L54.2 12.2 Z"
              fill="#FDE047"
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.75, 1.1, 0.75] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 0.9, ease: 'easeInOut' }}
              style={{ transformOrigin: '55px 13px' }}
            />
          </>
        )}
      </svg>
    </motion.div>
  );
}

export function ChristmasGiftDropButton({
  size = 36,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [dropOpen, setDropOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [mounted, setMounted] = useState(false);
  const popoverId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!dropOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [dropOpen]);

  const handleToggleGift = () => {
    setDropOpen((prev) => {
      const next = !prev;
      if (next) setBurstKey((k) => k + 1);
      return next;
    });
  };

  return (
    <div className={`relative w-fit ${className}`}>
      <button
        type="button"
        aria-label="Open Christmas Special 26 AI Elements Drop"
        aria-expanded={dropOpen}
        aria-controls={popoverId}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleToggleGift}
        className="relative inline-flex cursor-pointer items-center justify-center rounded-xl p-0.5 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <RealisticChristmasGiftBox open={dropOpen} hovered={hovered} size={size} />

        {/* Ribbons + Snow Burst on Click */}
        {!prefersReducedMotion && burstKey > 0 && (
          <div
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-visible"
          >
            {RIBBON_BURST.map((r) => (
              <motion.span
                key={r.id}
                initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                animate={{
                  x: r.x,
                  y: [0, r.y, r.y + 18],
                  scale: [0.4, 1.15, 0.75],
                  rotate: r.rot,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.85, ease: EASE_OUT }}
                style={{
                  width: r.w,
                  height: r.h,
                  backgroundColor: r.color,
                }}
                className="absolute rounded-full"
              />
            ))}

            {SNOW_BURST.map((s) => (
              <motion.span
                key={s.id}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                animate={{
                  x: s.x,
                  y: [0, s.y, s.y + 22],
                  scale: [0.3, 1.1, 0.5],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 0.95,
                  delay: s.delay,
                  ease: EASE_OUT,
                }}
                style={{ width: s.size, height: s.size }}
                className="absolute rounded-full bg-sky-200 dark:bg-white"
              />
            ))}
          </div>
        )}
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {dropOpen && (
              <motion.div
                key="christmas-drop-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                onClick={() => setDropOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px] dark:bg-black/55"
              >
                <motion.div
                  id={popoverId}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Christmas Special 26 AI Elements Drop"
                  onClick={(e) => e.stopPropagation()}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 10, scale: 0.9, filter: 'blur(4px)' }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: 6,
                                scale: 0.95,
                                filter: 'blur(3px)',
                                transition: { duration: 0.14, ease: EASE_OUT },
                              }
                        }
                        transition={prefersReducedMotion ? { duration: 0.1 } : SPRING_SNAPPY}
                        className="relative w-full max-w-[320px] overflow-visible"
                      >
                        {/* Screen-wide Big Snow & Ribbon Blast around the opened card */}
                        {!prefersReducedMotion && (
                          <div
                            key={`modal-burst-${burstKey}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-visible"
                          >
                            {RIBBON_BURST.map((r) => (
                              <motion.span
                                key={`m-${r.id}`}
                                initial={{ x: 0, y: 0, scale: 0.4, rotate: 0, opacity: 1 }}
                                animate={{
                                  x: r.x,
                                  y: [0, r.y, r.y + 42],
                                  scale: [0.5, 1.25, 0.85],
                                  rotate: r.rot,
                                  opacity: [1, 1, 0],
                                }}
                                transition={{ duration: 1.15, ease: EASE_OUT }}
                                style={{
                                  width: r.w,
                                  height: r.h,
                                  backgroundColor: r.color,
                                }}
                                className="absolute rounded-full"
                              />
                            ))}

                            {SNOW_BURST.map((s) => (
                              <motion.span
                                key={`m-${s.id}`}
                                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                                animate={{
                                  x: s.x,
                                  y: [0, s.y, s.y + 48],
                                  scale: [0.3, 1.25, 0.55],
                                  opacity: [0, 1, 0],
                                }}
                                transition={{
                                  duration: 1.25,
                                  delay: s.delay,
                                  ease: EASE_OUT,
                                }}
                                style={{ width: s.size, height: s.size }}
                                className="absolute rounded-full bg-sky-100 ring-1 ring-sky-200/70 dark:bg-white dark:ring-white/40"
                              />
                            ))}
                          </div>
                        )}

                        {/* Card Surface with Realistic Christmas Pattern & Inner Glow */}
                        <div className="relative overflow-hidden rounded-2xl border-[0.5px] border-black/10 bg-white/95 p-4 shadow-[0_18px_44px_-14px_rgba(0,0,0,0.16),inset_0_0_26px_rgba(186,230,253,0.5),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/95 dark:shadow-[0_22px_54px_-14px_rgba(0,0,0,0.75),inset_0_0_28px_rgba(125,211,252,0.16),inset_0_1px_1px_rgba(255,255,255,0.14)]">
                          {/* Realistic Illustrated Christmas Pattern (Snowy Pine Branches, 3D Gifts, Faceted Glacier) */}
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 320 200"
                            fill="none"
                            preserveAspectRatio="xMidYMid slice"
                            className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none opacity-75 dark:opacity-60"
                          >
                            <defs>
                              <linearGradient id="pat-snow" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="65%" stopColor="#e0f2fe" />
                                <stop offset="100%" stopColor="#bae6fd" />
                              </linearGradient>
                              <radialGradient id="pat-bauble-red" cx="35%" cy="30%" r="68%">
                                <stop offset="0%" stopColor="#fecaca" />
                                <stop offset="30%" stopColor="#ef4444" />
                                <stop offset="75%" stopColor="#b91c1c" />
                                <stop offset="100%" stopColor="#7f1d1d" />
                              </radialGradient>
                              <radialGradient id="pat-bauble-gold" cx="35%" cy="30%" r="68%">
                                <stop offset="0%" stopColor="#fef9c3" />
                                <stop offset="35%" stopColor="#facc15" />
                                <stop offset="80%" stopColor="#ca8a04" />
                                <stop offset="100%" stopColor="#854d0e" />
                              </radialGradient>
                              <linearGradient id="pat-glacier-lit" x1="0" y1="0" x2="0.4" y2="1">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="45%" stopColor="#e0f2fe" />
                                <stop offset="100%" stopColor="#7dd3fc" />
                              </linearGradient>
                              <linearGradient id="pat-glacier-shade" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#7dd3fc" />
                                <stop offset="55%" stopColor="#38bdf8" />
                                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
                              </linearGradient>
                              <linearGradient id="pat-gift-red" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#ef4444" />
                                <stop offset="100%" stopColor="#991b1b" />
                              </linearGradient>
                              <linearGradient id="pat-gift-green" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#22c55e" />
                                <stop offset="100%" stopColor="#14532d" />
                              </linearGradient>
                              <linearGradient id="pat-ribbon-gold" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#fef08a" />
                                <stop offset="50%" stopColor="#eab308" />
                                <stop offset="100%" stopColor="#a16207" />
                              </linearGradient>
                            </defs>

                            {/* Top-Right Realistic Snowy Pine Branch & Glass Ornaments */}
                            <g transform="translate(198, -4)">
                              {/* Woody twig spine */}
                              <path
                                d="M126 6 C96 16, 62 24, 24 27"
                                stroke="#5c3a21"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                              />
                              <path
                                d="M98 15 C76 28, 56 36, 36 42"
                                stroke="#5c3a21"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                              />
                              {/* Dense layered pine needles (back dark layer) */}
                              <path
                                d="M26 27 L18 19 M34 26 L26 16 M44 25 L36 14 M54 23 L47 12 M64 21 L58 10 M76 19 L70 7 M88 16 L83 5 M100 13 L96 2 M112 10 L108 0 M38 41 L30 49 M48 39 L42 48 M60 35 L55 45 M72 31 L68 41 M84 27 L81 37 M96 22 L94 33"
                                stroke="#0f3d21"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                              {/* Mid spruce needles */}
                              <path
                                d="M28 27 L22 35 M38 26 L32 34 M48 25 L43 34 M59 23 L54 32 M70 20 L66 30 M82 18 L79 28 M94 14 L92 25 M42 40 L34 32 M53 37 L46 29 M65 33 L59 24 M77 29 L72 20"
                                stroke="#166534"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                              />
                              {/* Brighter foreground needles */}
                              <path
                                d="M32 26 L28 18 M46 24 L42 15 M62 21 L58 12 M78 18 L75 9 M95 14 L93 5 M50 38 L46 46 M68 32 L65 40 M88 25 L86 33"
                                stroke="#15803d"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              />
                              {/* Soft snow resting along branch */}
                              <path
                                d="M24 26 C38 21, 56 18, 72 15 C88 11, 106 6, 124 3 C112 11, 94 17, 74 21 C54 25, 36 27, 24 26 Z"
                                fill="url(#pat-snow)"
                              />
                              <path
                                d="M38 39 C52 34, 68 29, 86 22 C76 29, 58 36, 42 41 Z"
                                fill="url(#pat-snow)"
                                opacity="0.9"
                              />
                              {/* Hanging Red Glass Ornament */}
                              <line x1="60" y1="24" x2="60" y2="36" stroke="#94a3b8" strokeWidth="0.8" />
                              <rect x="58.2" y="35" width="3.6" height="2.4" rx="0.6" fill="#ca8a04" />
                              <circle cx="60" cy="43" r="6" fill="url(#pat-bauble-red)" />
                              <ellipse cx="58" cy="40.6" rx="1.6" ry="1.1" transform="rotate(-25 58 40.6)" fill="#ffffff" opacity="0.65" />
                              {/* Hanging Gold Glass Ornament */}
                              <line x1="90" y1="18" x2="90" y2="29" stroke="#94a3b8" strokeWidth="0.8" />
                              <rect x="88.4" y="28" width="3.2" height="2.2" rx="0.6" fill="#ca8a04" />
                              <circle cx="90" cy="35" r="4.8" fill="url(#pat-bauble-gold)" />
                              <ellipse cx="88.4" cy="33.1" rx="1.3" ry="0.9" transform="rotate(-25 88.4 33.1)" fill="#ffffff" opacity="0.7" />
                            </g>

                            {/* Top-Left Snowy Pine Sprig & Holly Berries */}
                            <g transform="translate(-8, -4)">
                              <path d="M0 10 C22 18, 44 22, 66 22" stroke="#5c3a21" strokeWidth="2" strokeLinecap="round" />
                              <path
                                d="M12 14 L16 6 M22 17 L27 8 M34 19 L39 10 M46 21 L51 12 M58 22 L63 14 M16 15 L12 24 M28 18 L24 27 M40 20 L36 29 M52 21 L49 30"
                                stroke="#14532d"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                              />
                              <path
                                d="M20 16 L24 8 M32 19 L36 11 M44 20 L48 13 M24 17 L20 25 M36 20 L33 28"
                                stroke="#166534"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              />
                              <path
                                d="M2 10 C18 14, 38 18, 60 20 C42 21, 20 18, 2 13 Z"
                                fill="url(#pat-snow)"
                              />
                              {/* Glossy holly berries */}
                              <circle cx="48" cy="21" r="2.6" fill="url(#pat-bauble-red)" />
                              <circle cx="53.5" cy="23" r="2.4" fill="url(#pat-bauble-red)" />
                              <circle cx="50.5" cy="18.2" r="2.2" fill="url(#pat-bauble-red)" />
                            </g>

                            {/* Bottom-Left Realistic Faceted Ice Glacier */}
                            <g transform="translate(6, 134)">
                              {/* Main tall glacier peak */}
                              <polygon points="20,66 44,14 54,66" fill="url(#pat-glacier-lit)" />
                              <polygon points="44,14 68,66 54,66" fill="url(#pat-glacier-shade)" />
                              {/* Left secondary peak */}
                              <polygon points="0,66 20,28 28,66" fill="url(#pat-glacier-lit)" />
                              <polygon points="20,28 38,66 28,66" fill="url(#pat-glacier-shade)" opacity="0.85" />
                              {/* Right glacier ridge */}
                              <polygon points="52,66 70,34 78,66" fill="url(#pat-glacier-lit)" />
                              <polygon points="70,34 90,66 78,66" fill="url(#pat-glacier-shade)" opacity="0.8" />
                              {/* Crisp crystalline facet edges */}
                              <polyline
                                points="0,66 20,28 28,46 44,14 55,44 70,34 90,66"
                                stroke="#ffffff"
                                strokeWidth="1"
                                strokeLinejoin="round"
                                opacity="0.9"
                              />
                              <line x1="44" y1="14" x2="54" y2="66" stroke="#ffffff" strokeWidth="0.8" opacity="0.7" />
                              <line x1="20" y1="28" x2="28" y2="66" stroke="#ffffff" strokeWidth="0.7" opacity="0.65" />
                              {/* Soft snow drift at glacier base */}
                              <path
                                d="M-4 66 C16 58, 38 61, 58 58 C74 56, 86 60, 96 66 Z"
                                fill="url(#pat-snow)"
                                opacity="0.9"
                              />
                              {/* Detailed 6-point ice crystal */}
                              <g transform="translate(14, 15)" stroke="#7dd3fc" strokeWidth="1.2" strokeLinecap="round">
                                <line x1="0" y1="-6.5" x2="0" y2="6.5" />
                                <line x1="-5.6" y1="-3.2" x2="5.6" y2="3.2" />
                                <line x1="-5.6" y1="3.2" x2="5.6" y2="-3.2" />
                                <circle cx="0" cy="0" r="1.4" fill="#ffffff" stroke="none" />
                              </g>
                            </g>

                            {/* Bottom-Right Realistic Shaded Gift Boxes on Snowy Pine */}
                            <g transform="translate(242, 138)">
                              {/* Pine bed */}
                              <path
                                d="M78 52 L52 46 M72 56 L42 52 M66 60 L34 58 M32 58 L20 50 M26 60 L12 56"
                                stroke="#166534"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                              {/* Crimson Gift Box with 3D side shading & Satin Gold Bow */}
                              <rect x="24" y="30" width="24" height="24" rx="2.5" fill="url(#pat-gift-red)" />
                              <rect x="40" y="30" width="8" height="24" rx="1.5" fill="#7f1d1d" opacity="0.35" />
                              <rect x="22" y="25" width="28" height="6" rx="1.8" fill="#dc2626" />
                              <rect x="22" y="29.5" width="28" height="1.5" fill="#7f1d1d" opacity="0.35" />
                              <rect x="34" y="25" width="4.2" height="29" fill="url(#pat-ribbon-gold)" />
                              <rect x="24" y="39" width="24" height="3.8" fill="url(#pat-ribbon-gold)" />
                              {/* Bow loops */}
                              <path
                                d="M36 25 C31 18, 25 21, 29 25 Z M36 25 C41 18, 47 21, 43 25 Z"
                                fill="url(#pat-ribbon-gold)"
                              />
                              <circle cx="36" cy="24.5" r="2" fill="#facc15" />

                              {/* Smaller Emerald Gift Box */}
                              <rect x="46" y="38" width="19" height="17" rx="2" fill="url(#pat-gift-green)" />
                              <rect x="59" y="38" width="6" height="17" rx="1.5" fill="#052e16" opacity="0.35" />
                              <rect x="44.5" y="34" width="22" height="4.8" rx="1.4" fill="#16a34a" />
                              <rect x="53.5" y="34" width="3.4" height="21" fill="url(#pat-ribbon-gold)" />
                              <path
                                d="M55.2 34 C51.5 29, 47.5 31, 50.5 34 Z M55.2 34 C58.9 29, 62.9 31, 59.9 34 Z"
                                fill="url(#pat-ribbon-gold)"
                              />
                              {/* Snow drift at base */}
                              <path
                                d="M4 62 C24 54, 48 56, 78 58 L78 66 L4 66 Z"
                                fill="url(#pat-snow)"
                                opacity="0.85"
                              />
                            </g>

                            {/* Gentle ambient snow specks */}
                            <circle cx="122" cy="18" r="1.6" fill="#bae6fd" />
                            <circle cx="176" cy="26" r="1.3" fill="#e0f2fe" />
                            <circle cx="148" cy="174" r="1.8" fill="#bae6fd" />
                            <circle cx="210" cy="168" r="1.4" fill="#e0f2fe" />
                            <circle cx="298" cy="96" r="1.5" fill="#bae6fd" />
                            <circle cx="20" cy="98" r="1.4" fill="#e0f2fe" />
                          </svg>

                          <div className="relative z-10 flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <RealisticChristmasGiftBox open hovered={false} size={36} />
                              <div>
                                <p className="text-[10px] font-semibold tracking-wide text-rose-600 uppercase dark:text-rose-400">
                                  Christmas Special
                                </p>
                                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                                  26 AI Elements Drop
                                </h2>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDropOpen(false)}
                              aria-label="Close"
                              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-black/5 hover:text-foreground active:scale-90 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="relative z-10 mt-2.5 text-xs leading-relaxed text-muted-foreground">
                            Chat threads, reasoning traces, streaming terminals, and many more.
                          </p>

                          <Link
                            href="/docs/components/action-confirmation"
                            onClick={() => setDropOpen(false)}
                            className="group/cta relative z-10 mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#dc2626] px-3.5 py-2 text-xs font-medium text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-2px_6px_rgba(127,29,29,0.4),inset_0_0_12px_rgba(254,202,202,0.28)] transition-[background-color,transform] duration-150 hover:bg-[#c81e1e] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                          >
                            <span>Explore AI Elements</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>,
                document.body
              )}
    </div>
  );
}

export function HeroCard({ onSurpriseMe, componentCount = 30 }: HeroCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8 w-full pt-4 pb-2 transition-all"
    >
      <div className="flex w-full flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Heading */}
        <div className="flex max-w-2xl flex-col space-y-2 text-left">
          <h1 className="text-xl font-medium tracking-tight text-foreground leading-snug md:text-2xl">
            Somehow, this shit looks good. <br />
            Made with Details. Named poorly.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            A collection of polished, reusable components for developers who care about how their interfaces look.
          </p>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href="/docs/introduction"
            className="inline-flex items-center justify-center gap-1 rounded-full border border-border/70 bg-accent px-4 py-2 text-xs font-semibold text-foreground shadow-pill-inset transition-all hover:bg-accent/80 active:scale-98 md:px-5 md:py-2.5 md:text-sm"
          >
            <span>Get Started</span>
          </Link>

          <Link
            href="/docs/components/animated-tab"
            prefetch={false}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-pill-glow transition-all hover:opacity-95 active:scale-98 md:px-6 md:py-2.5 md:text-sm"
          >
            <DuoPuzzlePiece className="h-4 w-4 text-white" />
            <span>Components</span>
          </Link>
        </div>
      </div>
    </motion.section>
  );
}
