'use client';

import * as React from 'react';
import { useSearchContext } from './search-context';
import { SearchModal, type SearchItem } from './SearchModal';
import { SHOWCASE_REGISTRY } from '@/app/landing/showcase.config';
import { sidebarData } from '@/lib/sidebar-data';

// Merge showcase items and any sidebar components so all doc pages and components are always searchable
const ALL_SEARCH_ITEMS: SearchItem[] = (() => {
  const seenSlugs = new Set<string>();
  const results: SearchItem[] = [];

  // 1. Add showcase items first
  for (const item of SHOWCASE_REGISTRY) {
    seenSlugs.add(item.slug.toLowerCase());
    results.push(item);
  }

  // 2. Add any additional components or doc pages from sidebar
  for (const group of sidebarData) {
    for (const item of group.items) {
      const slug = item.href.replace(/^\/docs\//, '');
      if (!seenSlugs.has(slug.toLowerCase())) {
        seenSlugs.add(slug.toLowerCase());
        results.push({
          id: slug.replace(/\//g, '-'),
          name: item.title,
          category: group.title.toLowerCase(),
          tag: (item as any).badge || group.title,
          slug: slug,
        });
      }
    }
  }

  return results;
})();

export function CommandPaletteModal() {
  const { openSearch, setOpenSearch } = useSearchContext();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setOpenSearch(!openSearch);
      }
      if (e.key === 'Escape') {
        setOpenSearch(false);
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [openSearch, setOpenSearch]);

  return (
    <SearchModal
      isOpen={openSearch}
      onClose={() => setOpenSearch(false)}
      items={ALL_SEARCH_ITEMS}
    />
  );
}

export default CommandPaletteModal;
