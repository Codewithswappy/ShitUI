'use client';

import React, { useState, useRef, useCallback, useId, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useReducedMotion, animate } from 'motion/react';
import { cn } from '@/lib/utils';
import { HelpCircle } from 'lucide-react';

export interface EffortTier {
  id: string;
  label: string;
  hint: string;
  accentText: string;
}

const EFFORT_TIERS: EffortTier[] = [
  { id: 'quick', label: 'Quick', hint: 'Fastest responses', accentText: 'text-sky-700 dark:text-sky-400' },
  { id: 'balanced', label: 'Balanced', hint: 'Recommended', accentText: 'text-orange-700 dark:text-orange-300' },
  { id: 'deep', label: 'Deep', hint: 'Extended reasoning', accentText: 'text-rose-600 dark:text-pink-300' },
  { id: 'max', label: 'Max', hint: 'Maximum depth', accentText: 'text-amber-700 dark:text-amber-300' },
];

// Bright, harmonious, non-purple palette (no green+orange muddy collision)
const FLUID_COLORS = [
  { minTier: 0, light: [56, 189, 248], dark: [56, 189, 248], speed: 0.95, orbit: 0.52, phase: 0.0 },  // Sky Blue
  { minTier: 0, light: [34, 211, 238], dark: [34, 211, 238], speed: -0.8, orbit: 0.48, phase: 1.9 },  // Bright Cyan
  { minTier: 1, light: [251, 146, 60], dark: [251, 146, 60], speed: 1.05, orbit: 0.52, phase: 3.1 },  // Soft Orange
  { minTier: 2, light: [244, 114, 182], dark: [244, 114, 182], speed: -0.95, orbit: 0.5, phase: 4.5 }, // Soft Pink
  { minTier: 3, light: [251, 191, 36], dark: [251, 191, 36], speed: 1.2, orbit: 0.5, phase: 2.3 },   // Warm Amber
  { minTier: 3, light: [251, 113, 133], dark: [251, 113, 133], speed: -1.15, orbit: 0.48, phase: 5.4 }, // Coral Rose
];

function FluidWaterFill({
  activeIndex,
  maxIndex,
  waveImpulse,
  prefersReducedMotion,
}: {
  activeIndex: number;
  maxIndex: number;
  waveImpulse: number;
  prefersReducedMotion: boolean | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ activeIndex, impulse: 0 });

  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (waveImpulse > 0) {
      stateRef.current.impulse = 1;
    }
  }, [waveImpulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 300;
    const h = 36;
    canvas.width = w;
    canvas.height = h;

    let animId = 0;
    let t = 0;

    const draw = () => {
      const { activeIndex: tier, impulse } = stateRef.current;
      stateRef.current.impulse *= 0.93;

      const isDark = document.documentElement.classList.contains('dark');
      const fillRatio = 0.14 + (tier / maxIndex) * 0.86;
      const activeWidth = w * fillRatio;

      ctx.clearRect(0, 0, w, h);

      // Bright, rich multi-color base (never white or dark/black)
      const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
      baseGrad.addColorStop(0, '#38bdf8');
      baseGrad.addColorStop(0.35, '#22d3ee');
      baseGrad.addColorStop(0.7, '#fb923c');
      baseGrad.addColorStop(1, '#f472b6');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // Whirlpool / swirling fluid blobs mixing organically across the full width
      const speedBoost = 1 + impulse * 2.4;
      if (!prefersReducedMotion) {
        t += 0.022 * speedBoost;
      }

      const activeBlobs = FLUID_COLORS.filter((c) => tier >= c.minTier);

      for (let i = 0; i < activeBlobs.length; i++) {
        const b = activeBlobs[i];
        const angle = t * b.speed + b.phase;
        const swirlAngle = angle * 1.6 + Math.sin(t * 0.7 + i) * 1.4;

        // Distribute swirling centers across the full 0..activeWidth span
        const homeX = ((i + 0.5) / activeBlobs.length) * Math.max(90, activeWidth);
        const cx = homeX + Math.min(55, activeWidth * 0.28) * Math.cos(angle + Math.sin(swirlAngle) * 0.7);
        const cy = h * (0.5 + 0.42 * Math.sin(swirlAngle + Math.cos(angle) * 0.5));
        const radius = Math.max(62, activeWidth * 0.36) * (0.9 + 0.16 * Math.sin(t * 1.3 + i * 2));

        const [r, g, bl] = isDark ? b.dark : b.light;
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, 0.88)`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${bl}, 0.45)`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [maxIndex, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full"
    />
  );
}

function UnifiedBrainIcon({
  gradientId,
  activeIndex,
  className,
}: {
  gradientId: string;
  activeIndex: number;
  className?: string;
}) {
  const glowFilterId = `${gradientId}-glow`;
  return (
    <svg viewBox="2.5 2.5 19 16.5" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={activeIndex === 0 ? '#34d399' : '#38bdf8'} />
          <stop offset="50%" stopColor={activeIndex <= 1 ? '#38bdf8' : '#fb923c'} />
          <stop
            offset="100%"
            stopColor={
              activeIndex === 0
                ? '#38bdf8'
                : activeIndex === 1
                  ? '#fb923c'
                  : activeIndex === 2
                    ? '#f472b6'
                    : '#fbbf24'
            }
          />
        </linearGradient>
        <filter id={glowFilterId} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feComposite in="SourceAlpha" in2="blur" operator="out" result="inverse" />
          <feFlood floodColor="#ffffff" floodOpacity="0.82" result="glowColor" />
          <feComposite in="glowColor" in2="inverse" operator="in" result="innerGlow" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerGlow" />
          </feMerge>
        </filter>
      </defs>
      {/* Solid unified brain silhouette with luminous inner glow */}
      <path
        d="M12 3.2c-.9 0-1.7.4-2.2 1a3.4 3.4 0 0 0-4.4 3.1c0 .4.1.8.2 1.2A3.2 3.2 0 0 0 3.5 11.4c0 1.1.5 2 1.4 2.6-.1.3-.1.7-.1 1a3.4 3.4 0 0 0 3.4 3.4c.9 0 1.7-.3 2.3-.9.4.5 1 .8 1.5.8s1.1-.3 1.5-.8c.6.6 1.4.9 2.3.9a3.4 3.4 0 0 0 3.4-3.4c0-.3 0-.7-.1-1 .9-.6 1.4-1.5 1.4-2.6a3.2 3.2 0 0 0-2.1-2.9c.1-.4.2-.8.2-1.2a3.4 3.4 0 0 0-4.4-3.1c-.5-.6-1.3-1-2.2-1Z"
        fill={`url(#${gradientId})`}
        filter={`url(#${glowFilterId})`}
      />
      {/* Subtle inner folds */}
      <path
        d="M12 4.8v12.8M9.1 8.4c-.9.3-1.5 1-1.5 1.9m1.5 3.3c-.8-.2-1.4-.8-1.6-1.5m7.4-3.7c.9.3 1.5 1 1.5 1.9m-1.5 3.3c.8-.2 1.4-.8 1.6-1.5"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface ScrubSliderProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  className?: string;
}

export function ScrubSlider({
  value: controlledValue,
  defaultValue = 1,
  onValueChange,
  className,
}: ScrubSliderProps) {
  const [internalIndex, setInternalIndex] = useState(defaultValue);
  const [isDragging, setIsDragging] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ placeTop: boolean; alignRight: boolean }>({
    placeTop: true,
    alignRight: true,
  });
  const [waveState, setWaveState] = useState<{ id: number; dir: 1 | -1; isMax: boolean }>({
    id: 0,
    dir: 1,
    isMax: false,
  });

  const baseId = useId().replace(/:/g, '');
  const pillFilterId = `${baseId}-pill`;
  const tooltipId = `${baseId}-tooltip`;
  const pillDispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const helpBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastClientX = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const updateTooltipPlacement = useCallback(() => {
    const el = helpBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTooltipPos({
      placeTop: rect.top > 110,
      alignRight: rect.right > 220 || window.innerWidth - rect.left < 220,
    });
  }, []);

  const maxIndex = EFFORT_TIERS.length - 1;
  const activeIndex = Math.max(0, Math.min(maxIndex, controlledValue ?? internalIndex));
  const activeTier = EFFORT_TIERS[activeIndex];
  const isMax = activeIndex === maxIndex;
  const percent = (activeIndex / maxIndex) * 100;

  // Physics: velocity squish/tilt, elastic overdrag, and screen-pull impulse
  const rawVelocity = useMotionValue(0);
  const smoothVelocity = useSpring(rawVelocity, { stiffness: 320, damping: 22 });
  const thumbTilt = useTransform(smoothVelocity, [-32, 32], [-14, 14]);
  const thumbSquishX = useTransform(smoothVelocity, [-32, 0, 32], [1.18, 1, 1.18]);
  const thumbSquishY = useTransform(smoothVelocity, [-32, 0, 32], [0.88, 1, 0.88]);

  const pullX = useMotionValue(0);
  const smoothPullX = useSpring(pullX, { stiffness: 320, damping: 20, mass: 0.75 });
  const pullScale = useMotionValue(1);
  const smoothPullScale = useSpring(pullScale, { stiffness: 320, damping: 22 });

  const rawOverdrag = useMotionValue(0);
  const smoothOverdrag = useSpring(rawOverdrag, { stiffness: 400, damping: 24 });
  const trackStretchX = useTransform(smoothOverdrag, [-8, 0, 8], [1.025, 1, 1.025]);

  // Continuous gentle water ripple on the slider liquid
  useEffect(() => {
    if (prefersReducedMotion || !pillDispRef.current) return;
    const ctrl = animate(4, 9, {
      duration: 2.6,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
      onUpdate: (v) => {
        if (waveState.id === 0) {
          pillDispRef.current?.setAttribute('scale', v.toFixed(2));
        }
      },
    });
    return () => ctrl.stop();
  }, [prefersReducedMotion, waveState.id]);

  // Dismiss tooltip on Escape (WCAG 2.1 SC 1.4.13) or outside tap on touch devices
  useEffect(() => {
    if (!showHelp) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowHelp(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (helpBtnRef.current && !helpBtnRef.current.contains(e.target as Node)) {
        setShowHelp(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [showHelp]);

  // Distortion wave spike on tier change / Max
  useEffect(() => {
    if (waveState.id === 0 || prefersReducedMotion || !pillDispRef.current) return;
    const pillPeak = waveState.isMax ? 22 : 14;
    const ctrl = animate(0, 1, {
      duration: waveState.isMax ? 0.22 : 0.16,
      ease: 'easeOut',
      onUpdate: (t) => {
        pillDispRef.current?.setAttribute('scale', (5 + t * pillPeak).toFixed(2));
      },
      onComplete: () => {
        animate(1, 0, {
          duration: waveState.isMax ? 0.6 : 0.4,
          ease: [0.22, 1, 0.36, 1],
          onUpdate: (t) => {
            pillDispRef.current?.setAttribute('scale', (5 + t * pillPeak).toFixed(2));
          },
        });
      },
    });
    return () => ctrl.stop();
  }, [waveState, prefersReducedMotion]);

  const triggerDistortionWave = useCallback(
    (dir: 1 | -1, hitMax: boolean) => {
      if (prefersReducedMotion) return;
      pullX.set(dir * (hitMax ? 8 : 4.5));
      pullScale.set(hitMax ? 1.022 : 1.01);
      setTimeout(() => {
        pullX.set(0);
        pullScale.set(1);
      }, 90);
      setWaveState((prev) => ({ id: prev.id + 1, dir, isMax: hitMax }));
    },
    [pullX, pullScale, prefersReducedMotion]
  );

  const commitIndex = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, Math.round(next)));
      if (clamped !== activeIndex) {
        const dir: 1 | -1 = clamped > activeIndex ? 1 : -1;
        triggerDistortionWave(dir, clamped === maxIndex);
      }
      if (controlledValue === undefined) {
        setInternalIndex(clamped);
      }
      onValueChange?.(clamped);
    },
    [maxIndex, activeIndex, controlledValue, onValueChange, triggerDistortionWave]
  );

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const rawRatio = (clientX - rect.left) / rect.width;

      if (rawRatio < 0) {
        rawOverdrag.set(Math.max(-8, rawRatio * 20));
      } else if (rawRatio > 1) {
        rawOverdrag.set(Math.min(8, (rawRatio - 1) * 20));
      } else {
        rawOverdrag.set(0);
      }

      const ratio = Math.max(0, Math.min(1, rawRatio));
      commitIndex(ratio * maxIndex);

      if (lastClientX.current !== null && !prefersReducedMotion) {
        const dx = clientX - lastClientX.current;
        rawVelocity.set(Math.max(-32, Math.min(32, dx * 2)));
      }
      lastClientX.current = clientX;
    },
    [maxIndex, commitIndex, rawOverdrag, rawVelocity, prefersReducedMotion]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastClientX.current = e.clientX;
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = () => {
    setIsDragging(false);
    lastClientX.current = null;
    rawVelocity.set(0);
    rawOverdrag.set(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keyMap: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowUp: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      ArrowDown: activeIndex - 1,
      Home: 0,
      End: maxIndex,
    };
    if (e.key in keyMap) {
      e.preventDefault();
      commitIndex(keyMap[e.key]);
    }
  };

  return (
    <div className={cn('relative w-full max-w-[320px] select-none', className)}>
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={pillFilterId} x="-15%" y="-25%" width="130%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.024 0.085"
              numOctaves="2"
              seed="7"
              result="pillNoise"
            />
            <feDisplacementMap
              ref={pillDispRef}
              in="SourceGraphic"
              in2="pillNoise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Clean card with soft inner glow (background clipped separately so tooltip never clips) */}
      <motion.div
        style={{
          x: prefersReducedMotion ? 0 : smoothPullX,
          scale: prefersReducedMotion ? 1 : smoothPullScale,
        }}
        className={cn(
          'relative rounded-2xl border p-4 transition-colors duration-300',
          'bg-[#FAFAFC] dark:bg-[#1A1B20]',
          'shadow-[inset_0_0_18px_rgba(255,255,255,0.9),inset_0_1px_0_rgba(255,255,255,1)]',
          'dark:shadow-[inset_0_0_22px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.12)]',
          isMax ? 'border-amber-300/60 dark:border-amber-400/35' : 'border-neutral-200/90 dark:border-white/[0.12]'
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        >
          {/* Soft multi-color mesh gradient on card (light & clean dark sheen) */}
          <div
            className="absolute inset-0 dark:hidden"
            style={{
              backgroundImage:
                'radial-gradient(circle at 10% 10%, rgba(125,211,252,0.22), transparent 52%), radial-gradient(circle at 90% 88%, rgba(253,186,116,0.20), transparent 55%), radial-gradient(circle at 78% 12%, rgba(249,168,212,0.16), transparent 50%)',
            }}
          />
          <div
            className="absolute inset-0 hidden dark:block"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(56,189,248,0.07) 0%, rgba(255,255,255,0.01) 50%, rgba(251,146,60,0.06) 100%)',
            }}
          />

          {/* Colourful Distortion Wave sweeping across card (sky -> orange -> pink -> amber) */}
          <AnimatePresence>
            {waveState.id > 0 && !prefersReducedMotion && (
              <motion.div
                key={`card-wave-${waveState.id}`}
                aria-hidden="true"
                initial={{
                  x: waveState.dir > 0 ? '-95%' : '120%',
                  opacity: waveState.isMax ? 0.72 : 0.42,
                }}
                animate={{
                  x: waveState.dir > 0 ? '130%' : '-110%',
                  opacity: 0,
                }}
                transition={{
                  duration: waveState.isMax ? 0.85 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-0 w-44 skew-x-[-14deg] bg-[linear-gradient(90deg,transparent_0%,rgba(56,189,248,0.28)_25%,rgba(251,146,60,0.28)_52%,rgba(244,114,182,0.26)_78%,transparent_100%)] blur-md"
              />
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-normal">
              <span className="text-muted-foreground">Effort</span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeTier.id}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.16 }}
                  className={cn('font-normal', activeTier.accentText)}
                >
                  {activeTier.label}
                </motion.span>
              </AnimatePresence>
            </div>

            <div
              className="relative"
              onMouseEnter={() => {
                updateTooltipPlacement();
                setShowHelp(true);
              }}
              onMouseLeave={() => setShowHelp(false)}
            >
              <button
                ref={helpBtnRef}
                type="button"
                aria-label="About effort levels"
                aria-expanded={showHelp}
                aria-describedby={showHelp ? tooltipId : undefined}
                onClick={() => {
                  updateTooltipPlacement();
                  setShowHelp((v) => !v);
                }}
                onFocus={() => {
                  updateTooltipPlacement();
                  setShowHelp(true);
                }}
                onBlur={() => setShowHelp(false)}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                <HelpCircle className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              </button>

              {/* Smart Tooltip anchored directly to ? (WCAG 1.4.13 hoverable + Escape-dismissible) */}
              <AnimatePresence>
                {showHelp && (
                  <motion.div
                    id={tooltipId}
                    role="tooltip"
                    initial={{ opacity: 0, y: tooltipPos.placeTop ? 4 : -4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: tooltipPos.placeTop ? 4 : -4, scale: 0.96 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      'absolute z-50 w-56 max-w-[calc(100vw-32px)] rounded-xl border border-border/80 bg-popover/95 px-3 py-2 text-[11px] font-normal leading-snug text-popover-foreground shadow-md backdrop-blur-md',
                      tooltipPos.placeTop ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
                      tooltipPos.alignRight ? 'right-0' : 'left-0'
                    )}
                  >
                    <p className="mb-1 text-foreground">Controls reasoning depth:</p>
                    <ul className="space-y-0.5 text-muted-foreground">
                      <li className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-400" />
                        <span>Quick &amp; Balanced for fast replies</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                        <span>Deep &amp; Max for complex tasks</span>
                      </li>
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Faster <-> Smarter (close to slider, normal font) */}
          <div className="mb-0.5 flex items-center justify-between text-[11px] font-normal text-muted-foreground/85">
            <span>Faster</span>
            <span>Smarter</span>
          </div>

          {/* Smooth Capsule Track */}
          <motion.div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Reasoning effort"
            aria-valuemin={0}
            aria-valuemax={maxIndex}
            aria-valuenow={activeIndex}
            aria-valuetext={`${activeTier.label}, ${activeTier.hint}`}
            style={{
              x: prefersReducedMotion ? 0 : smoothOverdrag,
              scaleX: prefersReducedMotion ? 1 : trackStretchX,
            }}
            onMouseDown={(e) => e.preventDefault()}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative flex h-9 touch-none cursor-grab items-center rounded-full active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 focus-visible:ring-offset-2"
          >
            {/* Smooth Pill Groove with Soft Inner Shadow & Rim Glow */}
            <div
              className={cn(
                'relative h-8 w-full overflow-hidden rounded-full border border-border/75 bg-muted/65 dark:border-white/[0.1] dark:bg-white/[0.04]',
                'shadow-[inset_0_2px_6px_rgba(15,23,42,0.09),inset_0_-1px_2px_rgba(255,255,255,0.85)]',
                'dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.45),inset_0_-1px_2px_rgba(255,255,255,0.05)]'
              )}
            >
              {/* Subtle step detent dots */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-4 right-4 flex items-center justify-between"
              >
                {EFFORT_TIERS.map((tier, idx) => (
                  <span
                    key={tier.id}
                    className={cn(
                      'h-1 w-1 rounded-full transition-opacity duration-200',
                      idx <= activeIndex ? 'opacity-0' : 'bg-muted-foreground/30 opacity-100'
                    )}
                  />
                ))}
              </div>

              {/* Swirling Whirlpool Water Fill (0px at start, 100% at Max) */}
              <motion.div
                animate={{
                  width:
                    activeIndex === 0
                      ? '0px'
                      : activeIndex === maxIndex
                        ? '100%'
                        : `calc(16px + (100% - 32px) * ${activeIndex / maxIndex})`,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.1 }
                    : { type: 'spring', stiffness: 380, damping: 28 }
                }
                className={cn(
                  'absolute inset-y-0 left-0 overflow-hidden',
                  activeIndex === maxIndex ? 'rounded-full' : 'rounded-l-full'
                )}
              >
                {/* Oversized in all directions so SVG displacement never exposes empty/black edges */}
                <div
                  className="absolute -inset-y-2 -left-4 w-[328px]"
                  style={{
                    filter: prefersReducedMotion ? undefined : `url(#${pillFilterId})`,
                  }}
                >
                  <FluidWaterFill
                    activeIndex={activeIndex}
                    maxIndex={maxIndex}
                    waveImpulse={waveState.id}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              </motion.div>

              {/* Refractive Wave sweeping across the pill */}
              <AnimatePresence>
                {waveState.id > 0 && !prefersReducedMotion && (
                  <motion.div
                    key={`pill-wave-${waveState.id}`}
                    aria-hidden="true"
                    initial={{
                      left: waveState.isMax ? '100%' : `${percent}%`,
                      scaleX: 0.75,
                      opacity: waveState.isMax ? 1 : 0.8,
                    }}
                    animate={{
                      left: waveState.isMax ? '-35%' : waveState.dir > 0 ? '125%' : '-35%',
                      scaleX: waveState.isMax ? 1.55 : 1.2,
                      opacity: 0,
                    }}
                    transition={{
                      duration: waveState.isMax ? 0.9 : 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="pointer-events-none absolute inset-y-0 w-36 -translate-x-1/2"
                  >
                    <div className="h-full w-full rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.55)_0%,rgba(251,146,60,0.38)_38%,rgba(56,189,248,0.28)_68%,transparent_85%)] backdrop-blur-[4px]" />
                    <div className="absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-200/90 to-transparent" />
                    <div className="absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200/80 to-transparent" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Soft Luminous Inner Glow Overlay on top of liquid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_12px_rgba(255,255,255,0.55),inset_0_1px_3px_rgba(255,255,255,0.8)] dark:shadow-[inset_0_0_10px_rgba(255,255,255,0.08),inset_0_1px_2px_rgba(255,255,255,0.14)]"
              />
            </div>

            {/* Brain Icon sized to the slider height, acting as the cap at the fill end */}
            <motion.div
              animate={{
                left: `calc(16px + (100% - 32px) * ${activeIndex / maxIndex})`,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : { type: 'spring', stiffness: 420, damping: 26, mass: 0.8 }
              }
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              {isMax && !prefersReducedMotion && (
                <motion.span
                  key={`ring-${waveState.id}`}
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: 2.35, opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full border border-amber-400/75"
                />
              )}

              <motion.div
                style={{
                  rotate: prefersReducedMotion ? 0 : thumbTilt,
                  scaleX: prefersReducedMotion ? 1 : thumbSquishX,
                  scaleY: prefersReducedMotion ? 1 : thumbSquishY,
                }}
                animate={{ scale: isDragging ? 1.12 : 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className="relative flex items-center justify-center"
              >
                <UnifiedBrainIcon
                  gradientId={`${baseId}-brain`}
                  activeIndex={activeIndex}
                  className="h-9 w-10"
                />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Footer Hint */}
          <div className="mt-2 flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeTier.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-xs text-muted-foreground"
              >
                {activeTier.hint}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function ScrubSliderDemo() {
  return (
    <div className="flex w-full items-center justify-center p-4">
      <ScrubSlider />
    </div>
  );
}
