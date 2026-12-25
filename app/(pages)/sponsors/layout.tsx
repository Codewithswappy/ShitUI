import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sponsors',
  description: 'Sponsor ShitUI and support open-source React UI components and AI Elements.',
  alternates: {
    canonical: 'https://shitui.in/sponsors',
  },
  openGraph: {
    title: 'Sponsors | ShitUI',
    description: 'Sponsor ShitUI and support open-source React UI components and AI Elements.',
    url: 'https://shitui.in/sponsors',
    siteName: 'ShitUI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sponsors | ShitUI',
    description: 'Sponsor ShitUI and support open-source React UI components and AI Elements.',
    creator: '@heyyswap',
    site: '@shituihq',
  },
};

export default function SponsorsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

