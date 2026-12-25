import React from 'react';
import { Metadata } from 'next';
import { TopNavigation } from '@/app/landing/TopNavigation';
import { Footer } from '@/app/landing/Footer';
import { PricingPageContent } from './PricingPageContent';
import { getServerTierPaymentUrls } from '@/app/(pages)/sponsors/sponsors-data';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Simple, transparent sponsorship pricing. Put your brand directly in front of front-end builders, designers, and developers.',
  alternates: {
    canonical: 'https://shitui.in/pricing',
  },
  openGraph: {
    title: 'Pricing | ShitUI',
    description:
      'Simple, transparent sponsorship pricing. Put your brand directly in front of front-end builders, designers, and developers.',
    url: 'https://shitui.in/pricing',
    siteName: 'ShitUI',
    type: 'website',
  },
};

export default function PricingPage() {
  return (
    <div className="relative min-h-screen w-full bg-background font-sans text-foreground selection:bg-primary/20 selection:text-primary">
      <TopNavigation />
      <PricingPageContent paymentUrls={getServerTierPaymentUrls()} />
      <Footer />
    </div>
  );
}
