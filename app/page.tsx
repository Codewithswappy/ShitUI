import type { Metadata } from 'next';
import { CuratedGallery } from './landing/CuratedGallery';
import { LandingSnowfall } from './landing/LandingSnowfall';
import { SponsorsSection } from './landing/SponsorsSection';
import { Testimonials } from './landing/Testimonials';
import { Footer } from './landing/Footer';
import { SmoothScroll } from '@/app/shared/SmoothScroll';
import { TopNavigation } from './landing/TopNavigation';

export const metadata: Metadata = {
  title: 'ShitUI - Free Animated React & AI UI Components',
  description:
    'Free, open-source React UI components and 26 AI Elements built with Tailwind CSS and Motion. Copy-paste or install with the official shadcn CLI and MCP server.',
  keywords: [
    'ShitUI',
    'React UI components',
    'AI Elements',
    'Tailwind CSS components',
    'Motion React',
    'shadcn registry',
    'Next.js UI library',
    'MCP UI server',
  ],
  alternates: {
    canonical: 'https://shitui.in',
  },
  openGraph: {
    title: 'ShitUI - Free Animated React & AI UI Components',
    description:
      'Free, open-source React UI components and 26 AI Elements built with Tailwind CSS and Motion. Copy-paste or install with the official shadcn CLI.',
    url: 'https://shitui.in',
    siteName: 'ShitUI',
    type: 'website',
    images: [
      {
        url: 'https://shitui.in/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'ShitUI - Free Animated React & AI UI Components',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShitUI - Free Animated React & AI UI Components',
    description:
      'Free, open-source React UI components and 26 AI Elements built with Tailwind CSS and Motion.',
    creator: '@heyyswap',
    site: '@shituihq',
    images: ['https://shitui.in/og-image.jpg'],
  },
};

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'ShitUI',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Web',
      url: 'https://shitui.in',
      description:
        'Free, open-source React UI component library with 53 components, 26 AI Elements, shadcn CLI support, and a free MCP server.',
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      author: {
        '@type': 'Person',
        name: 'Swapnil Kalambe',
        url: 'https://x.com/heyyswap',
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is ShitUI?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ShitUI is a free, open-source React UI component library built with Tailwind CSS, Motion, and TypeScript, including 26 AI Elements and official shadcn CLI support.',
          },
        },
        {
          '@type': 'Question',
          name: 'How do I install ShitUI components?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Run npx shadcn@latest add @shitui/<component-name> in your React or Next.js project, or copy the code directly from the docs.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does ShitUI support AI coding tools via MCP?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Connect Cursor, Claude, Codex, or VS Code to https://shitui.in/api/mcp with no API key required.',
          },
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <SmoothScroll>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <div className="relative min-h-screen w-full overflow-x-clip bg-background font-sans text-foreground transition-colors selection:bg-primary/20 selection:text-primary">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[380px] sm:h-[420px] bg-[radial-gradient(ellipse_85%_85%_at_50%_0%,rgba(186,230,253,0.34)_0%,rgba(224,242,254,0.16)_45%,transparent_80%)] dark:bg-[radial-gradient(ellipse_85%_90%_at_50%_0%,rgba(255,255,255,0.15)_0%,rgba(255,255,255,0.06)_42%,transparent_80%)]"
        />
        <LandingSnowfall />
        <TopNavigation />
        <main className="relative z-10 w-full">
          <CuratedGallery activeCategory="all" />
        </main>
        <Testimonials />
        <SponsorsSection />
        <Footer showGradualBlur={false} />
      </div>
    </SmoothScroll>
  );
}
