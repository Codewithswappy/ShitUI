'use client';

import React, { useState, useEffect } from 'react';
import { TopNavigation } from './TopNavigation';
import { CuratedGallery } from './CuratedGallery';
import { SponsorsSection } from './SponsorsSection';
import { Testimonials } from './Testimonials';
import { NewFooter } from './NewFooter';
import { LandingSnowfall } from './LandingSnowfall';
import { useSearchContext } from './search-context';

export function NewLandingPage() {
  const [stars, setStars] = useState<number | null>(null);
  const { setOpenSearch } = useSearchContext();

  useEffect(() => {
    let isMounted = true;
    fetch('https://api.github.com/repos/Codewithswappy/ShitUI')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && typeof data.stargazers_count === 'number') {
          setStars(data.stargazers_count);
        }
      })
      .catch((err) => {
        console.error('Error fetching stars:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-background font-sans text-foreground transition-colors selection:bg-primary/20 selection:text-primary">
      {/* Unified top halo layer spanning across both navbar and hero as one */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[380px] sm:h-[420px] bg-[radial-gradient(ellipse_85%_85%_at_50%_0%,rgba(186,230,253,0.34)_0%,rgba(224,242,254,0.16)_45%,transparent_80%)] dark:bg-[radial-gradient(ellipse_85%_90%_at_50%_0%,rgba(255,255,255,0.15)_0%,rgba(255,255,255,0.06)_42%,transparent_80%)]"
      />

      {/* Natural falling snow + subtle sparkles across landing page */}
      <LandingSnowfall />

      {/* 1. Top Brand Header with integrated pill navigation (Sponsors, Changelog, Search) & theme toggle */}
      <TopNavigation
        starsCount={stars}
        onOpenSearch={() => setOpenSearch(true)}
      />

      {/* 2. Main Multi-column Curated Showcase Gallery with Hero Card */}
      <main className="relative z-10 w-full">
        <CuratedGallery activeCategory="all" />
      </main>

      {/* 3. Community Testimonials Wall */}
      <Testimonials />

      {/* 4. Bento Sponsors & Backers Showcase */}
      <SponsorsSection />

      {/* 5. Elegant Minimal Footer (bottom gradual blur disabled for now) */}
      <NewFooter showGradualBlur={false} />
    </div>
  );
}
export default NewLandingPage;
