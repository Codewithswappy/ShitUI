'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { usePreviewStage } from './preview-context';

export interface SidebarItem {
  title: string;
  href: string;
  badge?: string;
  depth?: number;
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export interface DocsSidebarProps extends React.ComponentProps<'nav'> {
  sections: SidebarSection[];
  onLinkClick?: () => void;
  containerRef?: React.RefObject<HTMLElement | null>;
  variant?: 'full' | 'floating';
  animatedSteps?: boolean;
  fadeEdges?: boolean;
  isOpen?: boolean;
  className?: string;
}

const RAIL_X = 11;
const BUMP_WIDTH = 10;

function ChristmasBellsBadge({
  hovered,
  index,
}: {
  hovered: boolean;
  index: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const phaseDelay = (index % 6) * 0.45;

  return (
    <motion.span
      aria-label="New"
      title="New"
      className="relative inline-flex h-[22px] w-[24px] shrink-0 items-center justify-center select-none"
      initial={false}
      animate={
        prefersReducedMotion
          ? undefined
          : hovered
          ? {
              scale: 1.18,
              rotate: [0, -14, 12, -8, 5, 0],
              transition: {
                scale: { type: 'spring', stiffness: 420, damping: 20 },
                rotate: { duration: 0.65, ease: 'easeInOut' },
              },
            }
          : {
              scale: 1,
              rotate: [0, -5, 4.5, -2.5, 0, 0, 0],
              transition: {
                scale: { type: 'spring', stiffness: 360, damping: 24 },
                rotate: {
                  duration: 3.6,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  delay: phaseDelay,
                  ease: 'easeInOut',
                },
              },
            }
      }
      style={{ transformOrigin: '50% 18%' }}
    >
      <svg
        viewBox="0 0 36 34"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Metallic polished 3D gold gradient */}
          <linearGradient id={`bell-gold-${index}`} x1="0.1" y1="0" x2="0.95" y2="1">
            <stop offset="0%" stopColor="#FFF4C2" />
            <stop offset="22%" stopColor="#F5C95B" />
            <stop offset="52%" stopColor="#D8921F" />
            <stop offset="80%" stopColor="#9E5E0B" />
            <stop offset="100%" stopColor="#E6B347" />
          </linearGradient>

          {/* Specular metallic highlight streak */}
          <linearGradient id={`bell-sheen-${index}`} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#FFF9DF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Bell interior dark bronze */}
          <linearGradient id={`bell-inner-${index}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5C3206" />
            <stop offset="100%" stopColor="#8B5112" />
          </linearGradient>

          {/* Clapper 3D radial gold */}
          <radialGradient id={`clapper-${index}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFF5C8" />
            <stop offset="45%" stopColor="#E0A130" />
            <stop offset="100%" stopColor="#8A500B" />
          </radialGradient>

          {/* Silk crimson bow gradient */}
          <linearGradient id={`bow-red-${index}`} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#F25C54" />
            <stop offset="55%" stopColor="#C92A25" />
            <stop offset="100%" stopColor="#841412" />
          </linearGradient>

          {/* Christmas holly leaf gradient */}
          <linearGradient id={`holly-${index}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B9B52" />
            <stop offset="100%" stopColor="#1B5C2B" />
          </linearGradient>
        </defs>

        {/* Holly leaves behind bow */}
        <path
          d="M15 9.2 C11.8 6.5 8.5 7.4 7.8 9.8 C9.5 10.6 11.8 10.8 15 9.8 Z"
          fill={`url(#holly-${index})`}
          stroke="#154721"
          strokeWidth="0.45"
        />
        <path
          d="M21 9.2 C24.2 6.5 27.5 7.4 28.2 9.8 C26.5 10.6 24.2 10.8 21 9.8 Z"
          fill={`url(#holly-${index})`}
          stroke="#154721"
          strokeWidth="0.45"
        />

        {/* Left Bell (Symmetric flared 3D bell rotated naturally) */}
        <motion.g
          transform="rotate(17 15.8 10.6)"
          style={{ transformOrigin: '15.8px 10.6px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : hovered
              ? { rotate: [17, 25, 10, 21, 17], transition: { duration: 0.6 } }
              : {
                  rotate: [17, 20.5, 14, 17, 17],
                  transition: {
                    duration: 3.6,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    delay: phaseDelay,
                    ease: 'easeInOut',
                  },
                }
          }
        >
          {/* Bell interior opening + clapper */}
          <ellipse cx="13.8" cy="24.2" rx="5.6" ry="1.8" fill={`url(#bell-inner-${index})`} />
          <circle cx="13.8" cy="25.2" r="2.0" fill={`url(#clapper-${index})`} />
          {/* Symmetric flared bell silhouette */}
          <path
            d="M13.8 9.8 C10.6 9.8 8.9 12.0 8.5 15.4 C8.1 18.7 7.1 21.1 5.3 22.8 C4.7 23.4 5.1 24.3 6.2 24.5 C8.8 25.0 11.4 25.2 13.8 25.2 C16.2 25.2 18.8 25.0 21.4 24.5 C22.5 24.3 22.9 23.4 22.3 22.8 C20.5 21.1 19.5 18.7 19.1 15.4 C18.7 12.0 17.0 9.8 13.8 9.8 Z"
            fill={`url(#bell-gold-${index})`}
            stroke="#8A520B"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
          {/* Specular shiny highlight */}
          <path
            d="M12.2 11.0 C10.6 11.5 9.9 13.4 9.6 16.0 C9.3 18.5 8.5 20.8 7.2 22.6 L9.5 23.1 C10.6 21.1 11.2 18.7 11.5 16.1 C11.8 13.7 12.3 11.9 13.3 11.1 Z"
            fill={`url(#bell-sheen-${index})`}
          />
          {/* Embossed gold rim band */}
          <path
            d="M6.4 22.7 Q13.8 24.2 21.2 22.7"
            fill="none"
            stroke="#FFF2B8"
            strokeOpacity="0.65"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Right Bell (Symmetric flared 3D bell rotated naturally) */}
        <motion.g
          transform="rotate(-17 20.2 10.6)"
          style={{ transformOrigin: '20.2px 10.6px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : hovered
              ? { rotate: [-17, -25, -10, -21, -17], transition: { duration: 0.6 } }
              : {
                  rotate: [-17, -20.5, -14, -17, -17],
                  transition: {
                    duration: 3.6,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    delay: phaseDelay,
                    ease: 'easeInOut',
                  },
                }
          }
        >
          {/* Bell interior opening + clapper */}
          <ellipse cx="22.2" cy="24.2" rx="5.6" ry="1.8" fill={`url(#bell-inner-${index})`} />
          <circle cx="22.2" cy="25.2" r="2.0" fill={`url(#clapper-${index})`} />
          {/* Symmetric flared bell silhouette */}
          <path
            d="M22.2 9.8 C19.0 9.8 17.3 12.0 16.9 15.4 C16.5 18.7 15.5 21.1 13.7 22.8 C13.1 23.4 13.5 24.3 14.6 24.5 C17.2 25.0 19.8 25.2 22.2 25.2 C24.6 25.2 27.2 25.0 29.8 24.5 C30.9 24.3 31.3 23.4 30.7 22.8 C28.9 21.1 27.9 18.7 27.5 15.4 C27.1 12.0 25.4 9.8 22.2 9.8 Z"
            fill={`url(#bell-gold-${index})`}
            stroke="#8A520B"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
          {/* Specular shiny highlight */}
          <path
            d="M23.8 11.0 C25.4 11.5 26.1 13.4 26.4 16.0 C26.7 18.5 27.5 20.8 28.8 22.6 L26.5 23.1 C25.4 21.1 24.8 18.7 24.5 16.1 C24.2 13.7 23.7 11.9 22.7 11.1 Z"
            fill={`url(#bell-sheen-${index})`}
          />
          {/* Embossed gold rim band */}
          <path
            d="M14.8 22.7 Q22.2 24.2 29.6 22.7"
            fill="none"
            stroke="#FFF2B8"
            strokeOpacity="0.65"
            strokeWidth="0.65"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Left S-curved Ribbon Tail with realistic secondary flutter */}
        <motion.g
          style={{ transformOrigin: '17.4px 9.6px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : hovered
              ? { rotate: [0, 12, -9, 6, 0], transition: { duration: 0.65, delay: 0.05 } }
              : {
                  rotate: [0, 5.5, -4, 2, 0, 0],
                  transition: {
                    duration: 3.6,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    delay: phaseDelay + 0.12,
                    ease: 'easeInOut',
                  },
                }
          }
        >
          <path
            d="M17.3 9.4 C13.6 11.4 9.6 13.4 6.2 17.4 L8.4 17.0 L9.2 19.2 C12.1 15.6 14.9 12.6 17.6 10.6 Z"
            fill={`url(#bow-red-${index})`}
            stroke="#75110F"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <path
            d="M16.2 10.3 C13.4 12.1 10.5 14.3 8.4 16.9"
            fill="none"
            stroke="#FF9D96"
            strokeOpacity="0.45"
            strokeWidth="0.45"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Right S-curved Ribbon Tail with realistic secondary flutter */}
        <motion.g
          style={{ transformOrigin: '18.6px 9.6px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : hovered
              ? { rotate: [0, -12, 9, -6, 0], transition: { duration: 0.65, delay: 0.05 } }
              : {
                  rotate: [0, -5.5, 4, -2, 0, 0],
                  transition: {
                    duration: 3.6,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    delay: phaseDelay + 0.12,
                    ease: 'easeInOut',
                  },
                }
          }
        >
          <path
            d="M18.7 9.4 C22.4 11.4 26.4 13.4 29.8 17.4 L27.6 17.0 L26.8 19.2 C23.9 15.6 21.1 12.6 18.4 10.6 Z"
            fill={`url(#bow-red-${index})`}
            stroke="#75110F"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <path
            d="M19.8 10.3 C22.6 12.1 25.5 14.3 27.6 16.9"
            fill="none"
            stroke="#FF9D96"
            strokeOpacity="0.45"
            strokeWidth="0.45"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Silk Crimson Bow Loops with inner folds */}
        <motion.g
          style={{ transformOrigin: '18px 8.5px' }}
          animate={
            prefersReducedMotion
              ? undefined
              : hovered
              ? { scale: [1, 1.06, 0.98, 1], transition: { duration: 0.45 } }
              : undefined
          }
        >
          <path
            d="M17.1 8.3 C13.1 3.1 8.4 4.1 9.4 8.6 C10.3 11.8 14.5 10.5 17.1 8.9 Z"
            fill={`url(#bow-red-${index})`}
            stroke="#75110F"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
          <path
            d="M16.2 8.4 C13.8 7.5 11.9 7.2 10.8 7.8"
            fill="none"
            stroke="#75110F"
            strokeOpacity="0.65"
            strokeWidth="0.5"
            strokeLinecap="round"
          />
          <path
            d="M18.9 8.3 C22.9 3.1 27.6 4.1 26.6 8.6 C25.7 11.8 21.5 10.5 18.9 8.9 Z"
            fill={`url(#bow-red-${index})`}
            stroke="#75110F"
            strokeWidth="0.55"
            strokeLinejoin="round"
          />
          <path
            d="M19.8 8.4 C22.2 7.5 24.1 7.2 25.2 7.8"
            fill="none"
            stroke="#75110F"
            strokeOpacity="0.65"
            strokeWidth="0.5"
            strokeLinecap="round"
          />
          {/* Bow center knot + silk highlight */}
          <rect
            x="16.1"
            y="6.7"
            width="3.8"
            height="3.5"
            rx="1.35"
            fill={`url(#bow-red-${index})`}
            stroke="#75110F"
            strokeWidth="0.55"
          />
          <circle cx="17.5" cy="7.9" r="0.65" fill="#FFACA6" fillOpacity="0.55" />
        </motion.g>

        {/* Subtle metallic glint sparkle on bell shoulder */}
        <motion.path
          d="M12.2 12.2 L12.6 13.4 L13.8 13.8 L12.6 14.2 L12.2 15.4 L11.8 14.2 L10.6 13.8 L11.8 13.4 Z"
          fill="#FFFBEA"
          animate={
            prefersReducedMotion
              ? { opacity: 0.7 }
              : {
                  opacity: hovered ? [0.4, 1, 0.4] : [0.25, 0.9, 0.25],
                  scale: hovered ? [0.8, 1.2, 0.8] : [0.85, 1.05, 0.85],
                }
          }
          transition={{
            duration: hovered ? 0.7 : 2.8,
            repeat: Infinity,
            delay: phaseDelay,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: '12.2px 13.8px' }}
        />
      </svg>
    </motion.span>
  );
}
const BUMP_HEIGHT = 16;
const DOT_OFFSET = 3.5;
const DOT_RADIUS = 2.2;
const LABEL_GAP = 9;

// Spring physics: fast leading apex, heavier lagging trail
const LEAD_SPRING = { stiffness: 260, damping: 26, mass: 0.65 };
const TRAIL_SPRING = { stiffness: 140, damping: 24, mass: 1.35 };

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

/**
 * Builds the smooth organic curve / bump path protruding towards the active text,
 * exactly matching the user's hand-drawn concept:
 * - 'full' (default): Continuous vertical line running the full length of the sidebar with curve at active item.
 * - 'floating': Localized curve segment around the active item that fades in and out.
 */
function buildOrganicCurvePath(
  railX: number,
  leadY: number,
  trailY: number,
  totalHeight: number,
  hasTarget: boolean,
  variant: 'full' | 'floating' = 'full'
): { d: string; topY: number; botY: number } {
  if (!hasTarget || totalHeight <= 0) {
    return {
      d: variant === 'full' ? `M ${railX} 0 L ${railX} ${totalHeight}` : '',
      topY: 0,
      botY: 0,
    };
  }

  const span = Math.abs(leadY - trailY);
  const apexY = leadY;
  const apexX = railX + BUMP_WIDTH;

  if (variant === 'floating') {
    const trailExtend = Math.max(34, 26 + span * 0.45);
    const topY = Math.max(0, Math.min(leadY, trailY) - trailExtend);
    const botY = Math.min(totalHeight, Math.max(leadY, trailY) + trailExtend);

    const d = [
      `M ${railX} ${topY.toFixed(1)}`,
      `L ${railX} ${(apexY - BUMP_HEIGHT).toFixed(1)}`,
      `C ${railX} ${(apexY - BUMP_HEIGHT * 0.45).toFixed(1)}, ${apexX} ${(apexY - BUMP_HEIGHT * 0.45).toFixed(1)}, ${apexX} ${apexY.toFixed(1)}`,
      `C ${apexX} ${(apexY + BUMP_HEIGHT * 0.45).toFixed(1)}, ${railX} ${(apexY + BUMP_HEIGHT * 0.45).toFixed(1)}, ${railX} ${(apexY + BUMP_HEIGHT).toFixed(1)}`,
      `L ${railX} ${botY.toFixed(1)}`,
    ].join(' ');

    return { d, topY, botY };
  }

  // variant === 'full': Full-height line running down the entire sidebar with curve at active item
  const topY = 0;
  const botY = totalHeight;

  const d = [
    `M ${railX} 0`,
    `L ${railX} ${(apexY - BUMP_HEIGHT).toFixed(1)}`,
    `C ${railX} ${(apexY - BUMP_HEIGHT * 0.45).toFixed(1)}, ${apexX} ${(apexY - BUMP_HEIGHT * 0.45).toFixed(1)}, ${apexX} ${apexY.toFixed(1)}`,
    `C ${apexX} ${(apexY + BUMP_HEIGHT * 0.45).toFixed(1)}, ${railX} ${(apexY + BUMP_HEIGHT * 0.45).toFixed(1)}, ${railX} ${(apexY + BUMP_HEIGHT).toFixed(1)}`,
    `L ${railX} ${totalHeight.toFixed(1)}`,
  ].join(' ');

  return { d, topY, botY };
}

function findScrollParent(node: HTMLElement | null): HTMLElement | Window {
  if (!node) return window;
  let parent = node.parentElement;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (
      style.overflowY === 'auto' ||
      style.overflowY === 'scroll' ||
      parent.classList.contains('overflow-y-auto')
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

export function DocsSidebar({
  className,
  sections,
  onLinkClick,
  containerRef,
  variant = 'full',
  animatedSteps = false,
  fadeEdges = true,
  isOpen = true,
  ...props
}: DocsSidebarProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { setIsInfoOpen, setIsCodeOpen } = usePreviewStage();

  // Flatten items for measuring and index tracking across sections
  const flatItems = React.useMemo(() => {
    const list: Array<
      SidebarItem & {
        sectionTitle: string;
        sectionIndex: number;
        isFirstInSection: boolean;
        globalIndex: number;
      }
    > = [];
    let count = 0;
    sections.forEach((sec, sIdx) => {
      sec.items.forEach((item, iIdx) => {
        list.push({
          ...item,
          sectionTitle: sec.title,
          sectionIndex: sIdx,
          isFirstInSection: iIdx === 0,
          globalIndex: count++,
        });
      });
    });
    return list;
  }, [sections]);

  const activeIndex = flatItems.findIndex((item) => pathname === item.href);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [clickedIndex, setClickedIndex] = React.useState<number | null>(null);

  // Clear clicked item lock once the new pathname has finished loading
  React.useEffect(() => {
    setClickedIndex(null);
  }, [pathname]);

  // Target item driving the curve:
  // 1. clicked item (locked during route transition so it never jumps back to old page)
  // 2. hovered item while browsing
  // 3. active route
  const targetIndex =
    clickedIndex !== null
      ? clickedIndex
      : hoveredIndex !== null
      ? hoveredIndex
      : activeIndex !== -1
      ? activeIndex
      : 0;

  const hasTarget = flatItems.length > 0 && targetIndex >= 0;

  const listRef = React.useRef<HTMLDivElement>(null);
  const rowRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const baseRailRef = React.useRef<SVGLineElement>(null);
  const curvePathRef = React.useRef<SVGPathElement>(null);
  const trailGradRef = React.useRef<SVGLinearGradientElement>(null);
  const activeDotRef = React.useRef<SVGCircleElement>(null);

  const [rowYs, setRowYs] = React.useState<number[]>([]);
  const [listHeight, setListHeight] = React.useState(0);

  // Target Y motion values with spring physics
  const initialY = rowYs[targetIndex] ?? 24;
  const targetMotionY = useMotionValue(initialY);

  const leadSpringY = useSpring(targetMotionY, LEAD_SPRING);
  const trailSpringY = useSpring(targetMotionY, TRAIL_SPRING);

  const leadY = reduceMotion ? targetMotionY : leadSpringY;
  const trailY = reduceMotion ? targetMotionY : trailSpringY;

  const isInitializedRef = React.useRef(false);

  // Measure row center positions relative to listRef using viewport coordinates (immune to offsetParent / transforms)
  const measure = React.useCallback(() => {
    if (!listRef.current) return;
    const listRect = listRef.current.getBoundingClientRect();
    const height = listRef.current.offsetHeight;
    const ys = flatItems.map((_, i) => {
      const row = rowRefs.current[i];
      if (!row) return 0;
      const rowRect = row.getBoundingClientRect();
      return rowRect.top - listRect.top + rowRect.height / 2;
    });
    setRowYs(ys);
    setListHeight(height);

    if (!isInitializedRef.current && ys[targetIndex] !== undefined && ys[targetIndex] > 0) {
      isInitializedRef.current = true;
      targetMotionY.set(ys[targetIndex]);
      if ('jump' in leadSpringY) (leadSpringY as any).jump(ys[targetIndex]);
      if ('jump' in trailSpringY) (trailSpringY as any).jump(ys[targetIndex]);
    }
  }, [flatItems, targetIndex, targetMotionY, leadSpringY, trailSpringY]);

  // Real-time hover handler that immediately sets spring target to exact hovered row
  const handleHover = React.useCallback(
    (index: number | null) => {
      setHoveredIndex(index);
      const targetIdx =
        clickedIndex !== null
          ? clickedIndex
          : index !== null
          ? index
          : (activeIndex !== -1 ? activeIndex : 0);
      const row = rowRefs.current[targetIdx];
      if (row && listRef.current) {
        const listRect = listRef.current.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        const y = rowRect.top - listRect.top + rowRect.height / 2;
        if (!isNaN(y) && y > 0) {
          targetMotionY.set(y);
        }
      } else if (rowYs[targetIdx] !== undefined && rowYs[targetIdx] > 0) {
        targetMotionY.set(rowYs[targetIdx]);
      }
    },
    [clickedIndex, activeIndex, targetMotionY, rowYs]
  );

  const handleItemClick = React.useCallback(
    (idx: number) => {
      setClickedIndex(idx);
      setIsInfoOpen(false);
      setIsCodeOpen(false);
      const row = rowRefs.current[idx];
      if (row && listRef.current) {
        const listRect = listRef.current.getBoundingClientRect();
        const rowRect = row.getBoundingClientRect();
        const y = rowRect.top - listRect.top + rowRect.height / 2;
        if (!isNaN(y) && y > 0) {
          targetMotionY.set(y);
        }
      } else if (rowYs[idx] !== undefined && rowYs[idx] > 0) {
        targetMotionY.set(rowYs[idx]);
      }
      onLinkClick?.();
    },
    [rowYs, targetMotionY, onLinkClick, setIsInfoOpen, setIsCodeOpen]
  );

  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);

  // Re-measure as stepped entrance animations settle
  React.useEffect(() => {
    if (animatedSteps && isOpen) {
      const t1 = setTimeout(measure, 80);
      const t2 = setTimeout(measure, 220);
      const t3 = setTimeout(measure, 450);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [measure, animatedSteps, isOpen]);

  // Update spring target when active route or row measurements change (while not hovering)
  React.useEffect(() => {
    if (hoveredIndex === null && hasTarget && rowYs[targetIndex] !== undefined && rowYs[targetIndex] > 0) {
      targetMotionY.set(rowYs[targetIndex]);
    }
  }, [targetIndex, rowYs, hasTarget, hoveredIndex, targetMotionY]);

  // Real-time 60fps SVG manipulation without React re-renders
  const updateSVG = React.useCallback(() => {
    if (!isOpen) {
      if (curvePathRef.current) curvePathRef.current.setAttribute('opacity', '0');
      if (activeDotRef.current) activeDotRef.current.setAttribute('opacity', '0');
      return;
    }

    const lY = leadY.get();
    const tY = trailY.get();

    if (hasTarget && listHeight > 0) {
      const { d, topY, botY } = buildOrganicCurvePath(RAIL_X, lY, tY, listHeight, true, variant);

      // 1. Update Organic Curve Path
      if (curvePathRef.current) {
        curvePathRef.current.setAttribute('d', d);
        curvePathRef.current.setAttribute('opacity', '1');
      }

      // 2. Update Trail Gradient coordinates for smooth start and end fade (in floating mode)
      if (trailGradRef.current && variant === 'floating') {
        trailGradRef.current.setAttribute('y1', `${topY}`);
        trailGradRef.current.setAttribute('y2', `${botY}`);
      }

      // 3. Update ONLY the Active Dot positioned right beside the curve apex
      if (activeDotRef.current) {
        activeDotRef.current.setAttribute('cx', `${RAIL_X + BUMP_WIDTH + DOT_OFFSET}`);
        activeDotRef.current.setAttribute('cy', `${lY}`);
        activeDotRef.current.setAttribute('opacity', '1');
      }
    } else {
      if (curvePathRef.current) curvePathRef.current.setAttribute('opacity', '0');
      if (activeDotRef.current) activeDotRef.current.setAttribute('opacity', '0');
    }
  }, [leadY, trailY, hasTarget, listHeight, variant, isOpen]);

  useMotionValueEvent(leadY, 'change', updateSVG);
  useMotionValueEvent(trailY, 'change', updateSVG);

  React.useEffect(() => {
    updateSVG();
  }, [updateSVG, listHeight, isOpen]);

  // Scroll active item into view on load if below viewport
  React.useEffect(() => {
    if (activeIndex !== -1 && rowRefs.current[activeIndex]) {
      const el = rowRefs.current[activeIndex];
      const scroller = containerRef?.current ?? findScrollParent(listRef.current);
      if (el && scroller !== window) {
        const scrollerRect = (scroller as HTMLElement).getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        if (elRect.top < scrollerRect.top || elRect.bottom > scrollerRect.bottom) {
          el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    }
  }, [activeIndex, containerRef]);

  const railColor = '[--rail:var(--primary,#3074fe)]';
  const maskId = `rail-line-fade-${React.useId().replace(/[^\w-]/g, '')}`;

  // Top and bottom 14px subtle soft fade calculation (valid SVG 0-1 fractions)
  const topFadeOffset = listHeight > 0 ? Math.min(0.04, 14 / listHeight).toFixed(4) : '0.02';
  const botFadeOffset = listHeight > 0 ? Math.max(0.96, (listHeight - 14) / listHeight).toFixed(4) : '0.98';

  return (
    <nav
      data-slot="docs-sidebar"
      aria-label="Docs Navigation"
      className={cn(
        'relative w-full text-sm select-none pt-2 pb-6',
        fadeEdges && '[mask-image:linear-gradient(to_bottom,transparent_0px,black_20px,black_calc(100%-24px),transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0px,black_20px,black_calc(100%-24px),transparent_100%)]',
        railColor,
        className 
      )}
      onMouseLeave={() => handleHover(null)}
      {...props}
    >
      <div ref={listRef} className="relative">
        {/* SVG Container: Soft Faded Guide Rail + Dynamic Active Curve & Outside Dot */}
        {listHeight > 0 && (
          <motion.svg
            initial={false}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-0 left-0 overflow-visible z-10"
            width={RAIL_X + BUMP_WIDTH + DOT_OFFSET + 12}
            height={listHeight}
            aria-hidden="true"
          >
            <defs>
              {/* Very small soft fade at start (top) and end (bottom) of the line */}
              <linearGradient
                id={`${maskId}-base-grad`}
                x1="0"
                y1="0"
                x2="0"
                y2={listHeight}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="white" stopOpacity="0" />
                <stop offset={topFadeOffset} stopColor="white" stopOpacity="1" />
                <stop offset={botFadeOffset} stopColor="white" stopOpacity="1" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id={`${maskId}-base-mask`}>
                <rect
                  x={-20}
                  y={0}
                  width={RAIL_X + BUMP_WIDTH + DOT_OFFSET + 40}
                  height={listHeight}
                  fill={`url(#${maskId}-base-grad)`}
                />
              </mask>

              {/* Active Trail Line Gradient for floating mode: Soft fade on start of trail line and end of the trail */}
              <linearGradient
                ref={trailGradRef}
                id={`${maskId}-trail-grad`}
                x1={RAIL_X}
                y1="0"
                x2={RAIL_X}
                y2="100"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--rail)" stopOpacity="0" />
                <stop offset="24%" stopColor="var(--rail)" stopOpacity="1" />
                <stop offset="76%" stopColor="var(--rail)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--rail)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Faded Rail Line Group (Slight 12px fade at start and end of line) */}
            <g mask={`url(#${maskId}-base-mask)`}>
              {/* 1. Straight Subtle Guide Rail */}
              <line
                ref={baseRailRef}
                x1={RAIL_X}
                y1={0}
                x2={RAIL_X}
                y2={listHeight}
                stroke="currentColor"
                strokeWidth="1.25"
                opacity={0}
                className="text-border/50 dark:text-border/30"
              />

              {/* 2. Active Liquid Trail Curve (Full line with curve or floating segment) */}
              <path
                ref={curvePathRef}
                d=""
                fill="none"
                stroke={variant === 'floating' ? `url(#${maskId}-trail-grad)` : 'var(--rail)'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-opacity duration-150"
                opacity={0}
              />
            </g>

            {/* 3. ONLY Dot: Positioned outside the apex of the curve, pointing toward the active text */}
            <circle
              ref={activeDotRef}
              cx={RAIL_X + BUMP_WIDTH + DOT_OFFSET}
              cy={0}
              r={DOT_RADIUS}
              fill="var(--rail)"
              opacity={0}
              className="transition-opacity duration-150"
            />
          </motion.svg>
        )}

        {/* Sections and Navigation Items */}
        <div className="space-y-4.5 sm:space-y-5">
          {sections.map((section, sIdx) => {
            const sectionStartIndex = sections
              .slice(0, sIdx)
              .reduce((acc, s) => acc + s.items.length, 0);

            const sectionContent = (
              <div className="space-y-1">
                {/* Section Header */}
                <div className="flex items-center justify-between px-1.5 pt-1.5 pb-1 text-[10px] font-medium tracking-[0.06em] text-foreground uppercase select-none">
                  <span className="flex items-center gap-1.5" style={{ paddingLeft: RAIL_X + 6 }}>
                    <span>{section.title}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {section.title === 'AI Elements' && (
                      <span className="relative inline-flex items-center gap-1 normal-case tracking-normal">
                        <span className="relative inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center overflow-visible">
                          <motion.svg
                            viewBox="0 0 64 64"
                            className="h-[22px] w-[22px] shrink-0"
                            aria-hidden="true"
                            animate={
                              reduceMotion
                                ? undefined
                                : { rotate: 360, scale: [0.97, 1.04, 0.97] }
                            }
                            transition={{
                              rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                              scale: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
                            }}
                          >
                            <defs>
                              <linearGradient id="ice-left" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#FFFFFF" />
                                <stop offset="55%" stopColor="#D6ECFF" />
                                <stop offset="100%" stopColor="#7BB3E8" />
                              </linearGradient>
                              <linearGradient id="ice-right" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#A5D2FF" />
                                <stop offset="55%" stopColor="#4F86C6" />
                                <stop offset="100%" stopColor="#235499" />
                              </linearGradient>
                              <radialGradient id="ice-pearl" cx="35%" cy="30%" r="65%">
                                <stop offset="0%" stopColor="#FFFFFF" />
                                <stop offset="60%" stopColor="#E0F2FE" />
                                <stop offset="100%" stopColor="#6BA0DB" />
                              </radialGradient>
                            </defs>

                            {/* Inner delicate crystal hexagon web (cleanly spaced inside r=10) */}
                            {[30, 90, 150, 210, 270, 330].map((deg) => (
                              <g key={`bridge-${deg}`} transform={`rotate(${deg} 32 32)`}>
                                <path
                                  d="M32 20.5 L34.2 25.0 L32 24.0 L29.8 25.0 Z"
                                  fill="url(#ice-right)"
                                />
                                <path
                                  d="M32 20.5 L32 24.0 L29.8 25.0 Z"
                                  fill="url(#ice-left)"
                                />
                              </g>
                            ))}

                            {/* 6 symmetric faceted dendritic arms (strictly inside ±30° wedge, zero overlap) */}
                            {[0, 60, 120, 180, 240, 300].map((deg) => (
                              <g key={`arm-${deg}`} transform={`rotate(${deg} 32 32)`}>
                                {/* Main tapered crystal spire */}
                                <path d="M32 2.5 L33.3 7.0 L32.9 27.5 L32 27.5 Z" fill="url(#ice-right)" />
                                <path d="M32 2.5 L30.7 7.0 L31.1 27.5 L32 27.5 Z" fill="url(#ice-left)" />

                                {/* Upper crown chevron */}
                                <path
                                  d="M32.2 8.4 L36.6 5.2 L37.3 6.5 L32.8 10.4 Z"
                                  fill="url(#ice-right)"
                                />
                                <path
                                  d="M31.8 8.4 L27.4 5.2 L26.7 6.5 L31.2 10.4 Z"
                                  fill="url(#ice-left)"
                                />

                                {/* Primary middle crystal branches */}
                                <path
                                  d="M32.3 14.5 L38.6 10.2 L39.2 11.6 L36.8 13.4 L38.3 14.5 L37.5 15.7 L34.9 14.7 L32.5 16.7 Z"
                                  fill="url(#ice-right)"
                                />
                                <path
                                  d="M31.7 14.5 L25.4 10.2 L24.8 11.6 L27.2 13.4 L25.7 14.5 L26.5 15.7 L29.1 14.7 L31.5 16.7 Z"
                                  fill="url(#ice-left)"
                                />

                                {/* Lower inner spurs */}
                                <path
                                  d="M32.3 20.6 L35.4 18.6 L35.8 19.8 L32.4 22.1 Z"
                                  fill="url(#ice-right)"
                                />
                                <path
                                  d="M31.7 20.6 L28.6 18.6 L28.2 19.8 L31.6 22.1 Z"
                                  fill="url(#ice-left)"
                                />

                                {/* Crisp frosted ice pearl nodes */}
                                <circle cx="32" cy="14.7" r="1.45" fill="url(#ice-pearl)" />
                                <circle cx="32" cy="8.7" r="1.05" fill="url(#ice-pearl)" />
                              </g>
                            ))}

                            {/* Center frosted crystal hub */}
                            <polygon
                              points="32,27.6 35.8,29.8 35.8,34.2 32,36.4 28.2,34.2 28.2,29.8"
                              fill="url(#ice-right)"
                            />
                            <circle cx="32" cy="32" r="2.6" fill="url(#ice-pearl)" />
                          </motion.svg>

                          {/* Small falling snow particles */}
                          {!reduceMotion &&
                            [
                              { x: -3, dx: -1.5, delay: 0, dur: 2.1, size: 'h-[2px] w-[2px]' },
                              { x: 2, dx: 1.5, delay: 0.65, dur: 2.4, size: 'h-[2.5px] w-[2.5px]' },
                              { x: 5, dx: -1, delay: 1.25, dur: 2.0, size: 'h-[1.5px] w-[1.5px]' },
                              { x: -1, dx: 1, delay: 1.75, dur: 2.3, size: 'h-[2px] w-[2px]' },
                            ].map((p, idx) => (
                              <motion.span
                                key={idx}
                                aria-hidden="true"
                                className={cn(
                                  'pointer-events-none absolute top-2.5 left-2 rounded-full bg-sky-300 dark:bg-sky-200',
                                  p.size
                                )}
                                initial={{ opacity: 0, x: p.x, y: 0, scale: 0.7 }}
                                animate={{
                                  opacity: [0, 0.9, 0.7, 0],
                                  x: [p.x, p.x + p.dx, p.x],
                                  y: [0, 7, 13],
                                  scale: [0.7, 1, 0.6],
                                }}
                                transition={{
                                  duration: p.dur,
                                  repeat: Infinity,
                                  delay: p.delay,
                                  ease: 'easeIn',
                                }}
                              />
                            ))}
                        </span>
                        <motion.span
                          className="bg-clip-text text-[9px] font-medium text-transparent"
                          style={{
                            backgroundImage:
                              'linear-gradient(110deg, #be123c 0%, #d97706 28%, #fef08a 45%, #15803d 62%, #be123c 100%)',
                            backgroundSize: '220% 100%',
                          }}
                          animate={
                            reduceMotion
                              ? undefined
                              : { backgroundPosition: ['100% 0%', '-120% 0%'] }
                          }
                          transition={{
                            duration: 4.2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        >
                          Christmas Special
                        </motion.span>
                      </span>
                    )}
                    <span className="text-[8px] text-muted-foreground/50 rounded-full px-1.5 py-0.5 bg-muted/40 border border-border/30">
                      {section.items.length}
                    </span>
                  </div>
                </div>

                {/* Items in Section */}
                <ul className="space-y-0.5">
                  {section.items.map((item, itemIdx) => {
                    const globalIdx = sectionStartIndex + itemIdx;
                    const isActive = pathname === item.href;
                    const isHovered = hoveredIndex === globalIdx;
                    const isExternal = item.href.startsWith('http');

                    const linkContent = (
                      <div
                        ref={(el) => {
                          if (globalIdx !== -1) {
                            rowRefs.current[globalIdx] = el;
                          }
                        }}
                        onMouseEnter={() => handleHover(globalIdx)}
                        className={cn(
                          'group flex w-full items-center justify-between rounded-md py-1.25 pr-2 text-left text-[13px] leading-[1.38] tracking-[-0.01em] transition-colors duration-150 outline-none',
                          isActive
                            ? 'font-medium text-foreground'
                            : isHovered
                            ? 'text-foreground'
                            : 'text-muted-foreground/75 hover:text-foreground'
                        )}
                        style={{
                          paddingLeft: RAIL_X + BUMP_WIDTH + DOT_OFFSET + LABEL_GAP,
                        }}
                      >
                        <span className="truncate">{item.title}</span>

                        {section.title === 'AI Elements' ? (
                          <ChristmasBellsBadge hovered={isHovered} index={itemIdx} />
                        ) : (
                          item.badge && (
                            <span
                              className={cn(
                                'shrink-0 rounded px-1.5 py-0.5 text-[7px] font-medium tracking-wider uppercase transition-all select-none',
                                item.badge.toLowerCase() === 'new' &&
                                  'bg-[#3f80ff] text-white shadow-pill-glow border border-white/20',
                                item.badge.toLowerCase() === 'updated' &&
                                  'border border-border bg-muted text-muted-foreground',
                                item.badge.toLowerCase() === 'pro' &&
                                  'border border-amber-500/30 bg-amber-500/20 text-amber-600 dark:text-amber-400',
                                !['new', 'updated', 'pro'].includes(item.badge.toLowerCase()) &&
                                  'bg-[#3f80ff] text-white shadow-pill-glow border border-white/20'
                              )}
                            >
                              {item.badge}
                            </span>
                          )
                        )}
                      </div>
                    );

                    return (
                      <li key={item.href}>
                        {isExternal ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleItemClick(globalIdx)}
                            className="block outline-none"
                          >
                            {linkContent}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={() => handleItemClick(globalIdx)}
                            className="block outline-none"
                          >
                            {linkContent}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );

            if (animatedSteps) {
              return (
                <motion.div
                  key={section.title || sIdx}
                  initial={{ opacity: 0, y: -16 }}
                  animate={
                    isOpen
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -12 }
                  }
                  transition={
                    isOpen
                      ? {
                          type: 'spring',
                          stiffness: 340,
                          damping: 26,
                          mass: 0.8,
                          delay: sIdx * 0.05,
                        }
                      : {
                          duration: 0.16,
                          ease: [0.32, 0, 0.67, 0],
                          delay: Math.max(0, (sections.length - 1 - sIdx) * 0.03),
                        }
                  }
                >
                  {sectionContent}
                </motion.div>
              );
            }

            return (
              <div key={section.title || sIdx}>
                {sectionContent}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default DocsSidebar;
