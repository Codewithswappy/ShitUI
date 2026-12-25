'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export type ThinkingOrbState =
  | 'working'
  | 'searching'
  | 'solving'
  | 'listening'
  | 'connecting'
  | 'weaving'
  | 'composing'
  | 'breathing'
  | 'shaping';

export const THINKING_ORB_STATES: ThinkingOrbState[] = [
  'working',
  'searching',
  'solving',
  'listening',
  'connecting',
  'composing',
  'breathing',
  'weaving',
  'shaping',
];

export interface ThinkingOrbProps {
  state?: ThinkingOrbState;
  size?: number;
  speed?: number;
  dark?: boolean;
  paused?: boolean;
  cursorGravity?: boolean;
  className?: string;
}

interface DustParticle {
  theta: number;
  phi: number;
  rJitter: number;
  sizeMul: number;
  phase: number;
  warmBias: number;
}

function buildPolarDust(count: number): DustParticle[] {
  const pts: DustParticle[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    // Concentrate particles toward both poles, leaving a quieter equatorial band
    const u = (i + 0.5) / count;
    const signed = u * 2 - 1; // -1..1
    const polar = Math.sign(signed) * Math.pow(Math.abs(signed), 0.58);
    const phi = Math.acos(Math.max(-1, Math.min(1, polar)));
    const theta = goldenAngle * i + ((i * 19) % 100) * 0.01;

    // Slight shell thickness jitter for natural volumetric stardust
    const h1 = ((i * 73) % 100) / 100;
    const h2 = ((i * 137) % 100) / 100;

    pts.push({
      theta,
      phi,
      rJitter: 0.91 + h1 * 0.14,
      sizeMul: 0.6 + h2 * 0.8,
      phase: ((i * 43) % 628) / 100,
      warmBias: h1,
    });
  }
  return pts;
}

export function ThinkingOrb({
  state = 'working',
  size = 32,
  speed = 1,
  dark,
  paused = false,
  cursorGravity = false,
  className,
}: ThinkingOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ state, size, speed, dark, paused, cursorGravity });
  const pointerRef = useRef({ x: 0, y: 0, active: false, px: 0, py: 0 });

  useEffect(() => {
    propsRef.current = { state, size, speed, dark, paused, cursorGravity };
  }, [state, size, speed, dark, paused, cursorGravity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Supersampled DPR (3x) for razor-sharp pinpoint stardust grains at every size
    const dpr = Math.max(3, Math.min(window.devicePixelRatio || 1, 3));
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    // Scale particle count proportionally so small orbs keep the same crisp spacing as 64px
    const count = size <= 24 ? 165 : size <= 40 ? 560 : 2400;
    const particles = buildPolarDust(count);

    let animId = 0;
    let clock = 0;
    let last = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const { state: st, size: sz, speed: sp, dark: dk, paused: ps, cursorGravity: cg } =
        propsRef.current;

      if (!ps && !prefersReduced) {
        clock += dt * sp;
      }

      const isDark =
        dk !== undefined ? dk : document.documentElement.classList.contains('dark');

      // Smooth cursor gravity vector
      const ptr = pointerRef.current;
      const targetPx = cg && ptr.active ? ptr.x : 0;
      const targetPy = cg && ptr.active ? ptr.y : 0;
      ptr.px += (targetPx - ptr.px) * 0.12;
      ptr.py += (targetPy - ptr.py) * 0.12;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sz, sz);
      ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

      const cx = sz / 2;
      const cy = sz / 2;
      const isSmall = sz <= 24;
      const baseRadius = sz * (isSmall ? 0.45 : 0.44);
      const motionBoost = isSmall ? 1.5 : sz <= 40 ? 1.2 : 1.0;

      const rotY = clock * 0.85 * motionBoost + (ptr.px / Math.max(1, sz)) * 0.9;
      const rotX = Math.sin(clock * 0.45 * motionBoost) * (isSmall ? 0.22 : 0.14) - (ptr.py / Math.max(1, sz)) * 0.9;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let theta = p.theta + rotY;
        let phi = p.phi;
        let rad = p.rJitter;
        let energy = 0;

        // Distinct organic state behaviors
        if (st === 'working') {
          theta += Math.sin(clock * 1.4 + p.phi * 2) * 0.22;
        } else if (st === 'searching') {
          const beam = (clock * 2.5) % (Math.PI * 2);
          const diff = Math.abs(Math.sin((theta - beam) * 0.5));
          energy = diff < 0.22 ? (0.22 - diff) * 4.2 : -0.15;
          rad += Math.max(0, energy) * 0.06;
        } else if (st === 'solving') {
          const dir = p.phi < Math.PI / 2 ? 1 : -1;
          theta += clock * 1.15 * dir;
          phi += Math.sin(clock * 2.2 + p.theta * 2) * 0.08;
        } else if (st === 'listening') {
          const pulse = Math.sin(clock * 5.2 - Math.abs(Math.cos(phi)) * 6.5);
          rad += pulse * 0.08;
          energy = Math.max(0, pulse * 0.65);
        } else if (st === 'connecting') {
          const flow = (clock * 0.6 + p.phase * 0.15) % 1;
          phi = flow * Math.PI;
          energy = Math.sin(flow * Math.PI) * 0.5;
        } else if (st === 'composing') {
          const wave = Math.sin(clock * 3.8 + theta * 2.0) * 0.12;
          phi += wave * Math.sin(phi);
          energy = Math.max(0, wave * 3.5);
        } else if (st === 'breathing') {
          const breath = 0.84 + 0.18 * Math.sin(clock * 1.5);
          rad *= breath;
          energy = (breath - 0.84) * 2.2;
        } else if (st === 'weaving') {
          theta += Math.cos(phi) * Math.sin(clock * 1.9) * 1.8;
          phi += Math.sin(theta * 3 + clock * 2.0) * 0.09;
        } else if (st === 'shaping') {
          const lobe =
            0.16 * Math.sin(theta * 5 - clock * 2.1) * Math.sin(phi * 3 + clock * 1.3);
          rad += lobe;
          energy = Math.max(0, lobe * 3.2);
        }

        const sinPhi = Math.sin(phi);
        const x = Math.cos(theta) * sinPhi * rad;
        const y = Math.cos(phi) * rad;
        const z = Math.sin(theta) * sinPhi * rad;

        // Tilt around X
        const ry = y * cosX - z * sinX;
        const rz = y * sinX + z * cosX;

        const perspective = 1 / (1 - rz * 0.24);
        let sx = cx + x * baseRadius * perspective;
        let sy = cy + ry * baseRadius * perspective;

        // Cursor gravity particle pull
        if (cg && (Math.abs(ptr.px) > 0.5 || Math.abs(ptr.py) > 0.5)) {
          const dx = cx + ptr.px - sx;
          const dy = cy + ptr.py - sy;
          const dist = Math.hypot(dx, dy);
          const pull = Math.max(0, 1 - dist / (sz * 0.65)) * 0.3;
          sx += dx * pull;
          sy += dy * pull;
        }

        // Polar concentration & clean equatorial separation
        const polarIntensity = Math.pow(Math.abs(ry), isSmall ? 1.15 : 1.35);
        const rimIntensity = Math.pow(Math.max(0, 1 - Math.abs(rz)), 0.75) * (isSmall ? 0.2 : 0.32);
        const depth = Math.max(isSmall ? 0.22 : 0.1, (rz + 1.15) / 2.15);
        const twinkle = isSmall
          ? 0.75 + 0.25 * Math.sin(clock * 4.2 + p.phase * 2.5)
          : 0.65 + 0.35 * Math.sin(clock * 3.2 + p.phase * 2.5);

        const alpha = Math.min(
          1,
          Math.max(
            isSmall ? 0.18 : 0.08,
            (polarIntensity * (isDark ? 1.15 : 1.22) + rimIntensity + energy * 0.55) *
              (0.32 + depth * 0.88) *
              twinkle
          )
        );

        const isTop = ry < 0;
        let rCol: number;
        let gCol: number;
        let bCol: number;

        if (isDark) {
          if (isTop) {
            // Bright luminous golden-amber & peach top pole
            rCol = 255;
            gCol = Math.round(185 + p.warmBias * 50);
            bCol = Math.round(105 + p.warmBias * 70);
          } else {
            // Radiant silver-white bottom pole
            rCol = 242;
            gCol = 248;
            bCol = 255;
          }
        } else {
          if (isTop) {
            // Vibrant warm amber-tangerine top pole
            rCol = Math.round(235 + p.warmBias * 20);
            gCol = Math.round(100 + p.warmBias * 45);
            bCol = Math.round(16 + p.warmBias * 32);
          } else {
            // Crisp vivid slate-cobalt bottom pole
            rCol = 28;
            gCol = 62;
            bCol = 118;
          }
        }

        // Scale grain size proportionally so small orbs match the 64px orb's fine stardust texture
        const scaleRatio = Math.max(0.55, Math.min(1, sz / 48));
        const grainPx = ((1.55 + p.sizeMul * 0.9 * depth) * scaleRatio) / dpr;
        const px = Math.round(sx * dpr) / dpr;
        const py = Math.round(sy * dpr) / dpr;

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.fillRect(px, py, grainPx, grainPx);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerMove={(e) => {
        if (!propsRef.current.cursorGravity) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - (rect.left + rect.width / 2);
        pointerRef.current.y = e.clientY - (rect.top + rect.height / 2);
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      style={{ width: size, height: size }}
      className={cn('inline-block shrink-0', className)}
    />
  );
}

// ============================================================================
// Interactive Demo for /lab Preview
// ============================================================================

export default function ThinkingOrbDemo() {
  const [orbState, setOrbState] = useState<ThinkingOrbState>('working');
  const [size, setSize] = useState<20 | 32 | 64>(64);
  const [cursorGravity, setCursorGravity] = useState(true);
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 p-4">
      <div className="flex h-24 w-24 items-center justify-center">
        <ThinkingOrb
          state={orbState}
          size={size}
          cursorGravity={cursorGravity}
          paused={paused}
        />
      </div>

      {/* State selector */}
      <div className="flex max-w-md flex-wrap justify-center gap-1.5">
        {THINKING_ORB_STATES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setOrbState(s)}
            className={cn(
              'min-h-7 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              orbState === s
                ? 'border-foreground bg-foreground text-background'
                : 'border-border/75 bg-background text-muted-foreground hover:text-foreground'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Size, Cursor Gravity & Pause */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {([20, 32, 64] as const).map((sz) => (
          <button
            key={sz}
            type="button"
            onClick={() => setSize(sz)}
            className={cn(
              'min-h-7 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              size === sz
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border/75 text-muted-foreground hover:text-foreground'
            )}
          >
            {sz}px
          </button>
        ))}

        <button
          type="button"
          onClick={() => setCursorGravity((v) => !v)}
          className={cn(
            'min-h-7 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            cursorGravity
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border/75 text-muted-foreground hover:text-foreground'
          )}
        >
          Gravity: {cursorGravity ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="min-h-7 cursor-pointer rounded-full border border-border/75 px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
    </div>
  );
}
