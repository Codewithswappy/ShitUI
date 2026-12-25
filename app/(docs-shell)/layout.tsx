import { DocsLayout } from '@/app/docs/DocsLayout';
import { sidebarData } from '@/lib/sidebar-data';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s - ShitUI',
    default: 'ShitUI - Free React UI Components',
  },
};

export default function DocsShellLayout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout sidebar={sidebarData} blank={false}>
      {children}
    </DocsLayout>
  );
}
