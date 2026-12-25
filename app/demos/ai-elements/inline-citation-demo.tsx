'use client';

import {
  InlineCitationRoot,
  InlineCitationText,
  InlineCitationCardTrigger,
  InlineCitationCardBody,
  InlineCitation,
  type InlineCitationSourceItem,
} from '@/components/ui/ai-elements/inline-citation';

const MULTI_SOURCES: InlineCitationSourceItem[] = [
  {
    title: 'React Server Components & Streaming',
    domain: 'react.dev',
    url: 'https://react.dev/reference/rsc/server-components',
    excerpt:
      'Server Components render ahead of time, keeping bundle size zero for server-only dependencies.',
    publishedAt: '2025',
  },
  {
    title: 'App Router Streaming Architecture',
    domain: 'nextjs.org',
    url: 'https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming',
    excerpt:
      'Streaming lets you progressively render UI from the server, sending chunks as data resolves.',
    publishedAt: '2025',
  },
  {
    title: 'AI SDK UI Message Streams',
    domain: 'ai-sdk.dev',
    url: 'https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol',
    excerpt:
      'Source URL parts stream inline alongside assistant text so citations appear as claims arrive.',
    publishedAt: '2025',
  },
];

export function InlineCitationDemo() {
  return (
    <div className="mx-auto w-full max-w-lg p-2">
      <p className="text-foreground/90 text-[13px] leading-relaxed">
        Annual enterprise plans include a 20% volume discount for 15+ seats
        <InlineCitation
          index={1}
          variant="number"
          domain="react.dev"
          title="Enterprise Volume Pricing Policy"
          excerpt="Organizations purchasing 15+ annual seats automatically receive a 20% tier discount and onboarding credits."
          href="https://react.dev"
          publishedAt="Q4 2025"
        />
        with zero-downtime SSO provisioning
        <InlineCitation
          index={2}
          variant="number"
          domain="nextjs.org"
          title="SAML 2.0 & SCIM Directory Sync"
          excerpt="Workspaces support Okta, Entra ID, and Google Workspace directory sync out of the box."
          href="https://nextjs.org"
        />
        . Modern AI interfaces also stream{' '}
        <InlineCitationRoot sources={MULTI_SOURCES}>
          <InlineCitationText>
            server-rendered UI and source citations progressively
          </InlineCitationText>
          <InlineCitationCardTrigger variant="pill" index={3} />
          <InlineCitationCardBody />
        </InlineCitationRoot>{' '}
        so readers can verify claims inline.
      </p>
    </div>
  );
}

export default InlineCitationDemo;
