'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { useTheme } from 'next-themes';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  isSparkle: boolean;
  rotation: number;
  rotSpeed: number;
}

const MAX_PILE_HEIGHT = 28; // max snowbank height in CSS px
const COL_WIDTH = 4; // heightmap resolution in CSS px

function createFlake(w: number, h: number, startAtTop: boolean): Flake {
  const rand = Math.random();
  const isSparkle = rand < 0.14;
  // Mix of small (1.4-2.6), medium (3-4.8), and large fluffy flakes (5.5-8.5)
  let r: number;
  if (isSparkle) {
    r = 4.5 + Math.random() * 4.5;
  } else if (rand < 0.55) {
    r = 1.4 + Math.random() * 1.4;
  } else if (rand < 0.85) {
    r = 3 + Math.random() * 1.8;
  } else {
    r = 5.5 + Math.random() * 3;
  }

  return {
    x: Math.random() * w,
    y: startAtTop ? -12 - Math.random() * 60 : Math.random() * (h * 0.75) - h * 0.1,
    r,
    vy: isSparkle ? 24 + Math.random() * 18 : 28 + r * 6 + Math.random() * 20,
    vx: (Math.random() - 0.5) * 10,
    driftAmp: 12 + Math.random() * 18,
    driftFreq: 0.4 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    opacity: isSparkle ? 0.65 + Math.random() * 0.3 : 0.45 + Math.random() * 0.45,
    isSparkle,
    rotation: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 1.4,
  };
}

export function LandingSnowfall() {
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(false);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === 'dark';
  }, [resolvedTheme]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setupSize();

    // Heightmap starts completely empty (0) so snow collects naturally as flakes land
    let cols = Math.ceil(width / COL_WIDTH) + 1;
    let heightMap = new Float32Array(cols);

    const handleResize = () => {
      const oldMap = heightMap;
      const oldCols = cols;
      setupSize();
      cols = Math.ceil(width / COL_WIDTH) + 1;
      const nextMap = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        const srcIdx = Math.min(oldCols - 1, Math.floor((i / cols) * oldCols));
        nextMap[i] = oldMap[srcIdx] || 0;
      }
      heightMap = nextMap;
    };
    window.addEventListener('resize', handleResize);

    // Initialize falling flakes (staggered in upper portion so none have landed yet)
    const flakeCount = Math.min(72, Math.max(40, Math.floor(width / 22)));
    const flakes: Flake[] = Array.from({ length: flakeCount }, () =>
      createFlake(width, height, false)
    );

    let animId = 0;
    let lastTime = performance.now();

    const drawSparkle = (
      x: number,
      y: number,
      radius: number,
      rotation: number,
      alpha: number,
      isDark: boolean
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = isDark ? 6 : 4;
      ctx.shadowColor = isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(15, 23, 42, 0.22)';
      ctx.fillStyle = '#ffffff';

      ctx.beginPath();
      const inner = radius * 0.22;
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const nextAngle = angle + Math.PI / 4;
        if (i === 0) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        ctx.lineTo(Math.cos(nextAngle) * inner, Math.sin(nextAngle) * inner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;
      const isDark = isDarkRef.current;

      ctx.clearRect(0, 0, width, height);

      // Update & draw falling flakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(t * f.driftFreq + f.phase) * f.driftAmp) * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;

        const col = Math.max(0, Math.min(cols - 1, Math.round(f.x / COL_WIDTH)));
        const groundY = height - heightMap[col];

        // Check if flake lands on the bottom or collected snow
        if (f.y >= groundY - 1) {
          // Deposit snow into nearby columns for a soft mound
          const deposit = Math.min(2.2, f.r * 0.42);
          const spread = Math.max(3, Math.round(f.r * 1.4));
          for (let offset = -spread; offset <= spread; offset++) {
            const c = col + offset;
            if (c >= 0 && c < cols) {
              const weight = Math.cos((offset / (spread + 1)) * (Math.PI / 2));
              heightMap[c] = Math.min(MAX_PILE_HEIGHT, heightMap[c] + deposit * weight * 0.55);
            }
          }
          // Respawn flake at the top
          flakes[i] = createFlake(width, height, true);
          continue;
        }

        // Fade in gently near top
        const topFade = f.y < 30 ? Math.max(0, (f.y + 15) / 45) : 1;
        const alpha = f.opacity * topFade;

        if (f.isSparkle) {
          const twinkle = 0.55 + 0.45 * Math.sin(t * 3.5 + f.phase);
          drawSparkle(f.x, f.y, f.r, f.rotation, alpha * twinkle, isDark);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          if (f.r >= 5) {
            // Large fluffy snowball with soft feathered radial gradient
            const grad = ctx.createRadialGradient(f.x, f.y, f.r * 0.15, f.x, f.y, f.r);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.85)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            if (!isDark) {
              ctx.shadowBlur = 4;
              ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
            }
          } else {
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = isDark ? 4 : 3;
            ctx.shadowColor = isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(15, 23, 42, 0.18)';
          }
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Gently settle/smooth the snow heightmap each frame so drifts look natural
      let hasSnow = false;
      for (let c = 1; c < cols - 1; c++) {
        const avg = (heightMap[c - 1] + heightMap[c] * 6 + heightMap[c + 1]) / 8;
        heightMap[c] = avg;
        if (avg > 0.25) hasSnow = true;
      }

      // Render collected snow bank along the bottom of the screen
      if (hasSnow) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height - heightMap[0]);

        for (let c = 0; c < cols - 1; c++) {
          const x0 = c * COL_WIDTH;
          const y0 = height - heightMap[c];
          const x1 = (c + 1) * COL_WIDTH;
          const y1 = height - heightMap[c + 1];
          const midX = (x0 + x1) / 2;
          const midY = (y0 + y1) / 2;
          ctx.quadraticCurveTo(x0, y0, midX, midY);
        }

        ctx.lineTo(width, height - heightMap[cols - 1]);
        ctx.lineTo(width, height);
        ctx.closePath();

        // Subtle shadow along the snow crest so pure white snow reads clearly in light mode
        ctx.shadowBlur = isDark ? 10 : 6;
        ctx.shadowOffsetY = -1;
        ctx.shadowColor = isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(15, 23, 42, 0.14)';

        const snowGrad = ctx.createLinearGradient(0, height - MAX_PILE_HEIGHT, 0, height);
        if (isDark) {
          snowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
          snowGrad.addColorStop(1, 'rgba(235, 240, 245, 0.92)');
        } else {
          snowGrad.addColorStop(0, '#ffffff');
          snowGrad.addColorStop(1, '#f3f4f6');
        }

        ctx.fillStyle = snowGrad;
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
}
