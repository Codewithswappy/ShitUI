import { Metadata } from 'next';
import { SmoothScroll } from '@/app/shared/SmoothScroll';
import { TopNavigation } from '@/app/landing/TopNavigation';
import { Footer } from '@/app/landing/Footer';

export const metadata: Metadata = {
  title: 'Changelog',
  description: 'New components, AI Elements drops, MCP updates, and improvements shipped to ShitUI.',
  alternates: {
    canonical: 'https://shitui.in/changelog',
  },
  openGraph: {
    title: 'Changelog | ShitUI',
    description: 'New components, AI Elements drops, MCP updates, and improvements shipped to ShitUI.',
    url: 'https://shitui.in/changelog',
    siteName: 'ShitUI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Changelog | ShitUI',
    description: 'New components, AI Elements drops, MCP updates, and improvements shipped to ShitUI.',
    creator: '@heyyswap',
    site: '@shituihq',
  },
};

export default function ChangelogLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <TopNavigation />
      <main className="relative w-full pt-0 md:pt-0">{children}</main>
      <Footer />
    </SmoothScroll>
  );
}
