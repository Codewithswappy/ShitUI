'use client';

import * as React from 'react';
import { DocsSidebar, SidebarSection } from './DocsSidebar';
import { DocsHeader } from './DocsHeader';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { usePathname } from 'next/navigation';
import { PreviewStageProvider } from './preview-context';
import { StageCliButton } from './StageCliButton';
import { DocRightPanel } from './DocRightPanel';
import { DocSponsors } from './DocSponsors';

export interface NewDocsLayoutProps {
  sidebar: SidebarSection[];
  children?: React.ReactNode;
  /** When true, renders a clean blank canvas. Default: false */
  blank?: boolean;
  /** Sidebar line/curve style: 'full' (continuous line) or 'floating' (localized indicator). Default: 'full' */
  sidebarVariant?: 'full' | 'floating';
  className?: string;
}

import { usePreviewStage } from './preview-context';
import { IconX } from '@tabler/icons-react';

export function NewDocsLayout(props: NewDocsLayoutProps) {
  return (
    <PreviewStageProvider>
      <NewDocsLayoutInner {...props} />
    </PreviewStageProvider>
  );
}

function NewDocsLayoutInner({
  sidebar,
  children,
  blank = false,
  sidebarVariant = 'floating',
  className,
}: NewDocsLayoutProps) {
  // Sidebar open by default on desktop, matching Sketch 1
  const [isOpen, setIsOpen] = React.useState(true);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const { isInfoOpen, setIsInfoOpen, setIsCodeOpen } = usePreviewStage();
  const pathname = usePathname();

  // A page is a component page only if it is under /docs/components (or legacy component categories)
  const isComponentPage =
    pathname.startsWith('/docs/components') ||
    pathname.startsWith('/docs/3d-elements') ||
    pathname.startsWith('/docs/text-animation') ||
    pathname.startsWith('/docs/interactive-background') ||
    pathname.startsWith('/docs/sections');
  const isDocPage = !isComponentPage;
  // Always preserve center stage alignment so closing the sidebar does not cause the preview to take the remaining width
  const shouldPreserveCenter = true;

  // Close mobile drawer on route change
  React.useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lock body scroll when mobile sheet is open
  React.useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  return (
    <div
      className={cn(
        'bg-background text-foreground flex h-screen w-full flex-col overflow-hidden select-none',
        className
      )}
    >
      {/* 1. Top Header */}
      <DocsHeader isSidebarOpen={isOpen || isMobileOpen} onToggleSidebar={handleToggleSidebar} />

      {/* 2. Main 3-Column Workspace Panel Container */}
      <div className="relative flex w-full flex-1 overflow-hidden">
        {/* Left Panel: Collapsible Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            width: isOpen ? 264 : shouldPreserveCenter ? 264 : 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 340,
            damping: 32,
            mass: 0.9,
          }}
          className="z-30 hidden h-full shrink-0 overflow-hidden rounded-none border-0 bg-transparent shadow-none lg:block"
        >
          <div className="flex h-full w-[264px] flex-col overflow-hidden px-2.5 py-3 select-none">
            {/* Top Navigation Links (scrollable, with smooth bottom fade mask when scrolling) */}
            <div
              className={cn(
                'scrollbar-thin min-h-0 flex-1 overflow-y-auto transition-opacity duration-200',
                isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
              )}
              style={{
                maskImage: 'linear-gradient(to bottom, black calc(100% - 24px), transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, black calc(100% - 24px), transparent 100%)',
              }}
            >
              <DocsSidebar
                sections={sidebar}
                isOpen={isOpen}
                variant={sidebarVariant}
                animatedSteps={true}
                onLinkClick={() => {
                  setIsInfoOpen(false);
                  setIsCodeOpen(false);
                }}
              />
              {/* Extra spacing at bottom of navigation so last section scrolls cleanly into full view */}
              <div className="h-6 w-full shrink-0" aria-hidden="true" />
            </div>
          </div>
        </motion.aside>

        {/* Center Panel: Component Preview Stage */}
        <main className="relative z-20 flex h-full min-w-0 flex-1 overflow-hidden rounded-none border-0 bg-transparent shadow-none transition-all duration-300">
          {!blank ? (
            <div className="relative flex h-full w-full items-center justify-center overflow-auto">
              {children}
            </div>
          ) : (
            <div className="text-muted-foreground/60 flex h-full w-full items-center justify-center text-sm">
              Select a component from the sidebar
            </div>
          )}
        </main>

        {/* Right Column: Upper Component Info (component pages only) + Lower Sponsor Card */}
        <aside
          data-slot="docs-right-panel"
          aria-label="Component details panel"
          className="relative z-10 hidden h-full w-80 shrink-0 flex-col justify-between gap-3 overflow-hidden p-4 pl-3 lg:flex"
        >
          {/* Upper Section: Component Details (Title, Tags, Credits, Contact) */}
          <div className="min-h-0 flex-1 overflow-hidden">
            {isComponentPage && <DocRightPanel />}
          </div>

          {/* Lower Section: Sponsor Card pinned to bottom */}
          <div className="relative w-full shrink-0 pt-1">
            <DocSponsors className="h-[200px] min-h-[200px] w-full" />
          </div>
        </aside>
      </div>

      {/* Mobile & Tablet Bottom Sheet Drawer (< 1024px) */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-60 select-none lg:hidden">
            {/* Backdrop with smooth blur fade */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={() => setIsMobileOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-xs dark:bg-black/75"
            />

            {/* Bottom Sheet Drawer Modal */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{
                type: 'spring',
                damping: 32,
                stiffness: 340,
                mass: 0.82,
              }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.55 }}
              onDragEnd={(e, info) => {
                if (info.offset.y > 80 || info.velocity.y > 400) {
                  setIsMobileOpen(false);
                }
              }}
              className="border-border/70 bg-card/98 absolute inset-x-0 bottom-0 flex h-[78vh] max-h-[720px] flex-col overflow-hidden rounded-t-[26px] border-t shadow-2xl backdrop-blur-2xl will-change-transform dark:bg-neutral-950/98"
            >
              {/* Drag Handle Bar at top */}
              <div className="flex w-full cursor-grab justify-center pt-3 pb-1 active:cursor-grabbing">
                <div className="bg-muted-foreground/25 hover:bg-muted-foreground/45 h-1.5 w-12 rounded-full transition-colors" />
              </div>

              {/* Sheet Header Row - Clean Navigation Title & Close Button Only */}
              <div className="flex shrink-0 items-center justify-between px-5 py-2.5">
                <span className="text-foreground text-sm font-semibold tracking-tight">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  aria-label="Close navigation"
                  className="bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all active:scale-95"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Navigation Sidebar Content */}
              <div className="scrollbar-thin flex-1 overflow-y-auto px-4 py-3">
                <DocsSidebar
                  sections={sidebar}
                  isOpen={true}
                  variant={sidebarVariant}
                  animatedSteps={true}
                  onLinkClick={() => {
                    setIsMobileOpen(false);
                    setIsInfoOpen(false);
                    setIsCodeOpen(false);
                  }}
                />
                {/* Mobile Drawer Bottom Sponsor Card */}
                <div className="mt-4 mb-2 w-full">
                  <DocSponsors className="h-[155px] w-full" />
                </div>
                {/* Generous bottom padding for safe area */}
                <div className="h-16 w-full shrink-0" aria-hidden="true" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NewDocsLayout;
