import React from 'react';
import AIMessageFeedbackDemo from './drafts/ai-message-feedback';
import SplitFaqDemo from './drafts/SplitFaq';
import ChatOnboardingDemo from './drafts/ChatOnboarding';
import InviteFieldDemo from './drafts/inviteField';

export interface LabDraft {
  id: string;
  name: string;
  category: string;
  description: string;
  component: React.ComponentType;
  tags?: string[];
}

export const LAB_DRAFTS: LabDraft[] = [
  {
    id: 'invite-field',
    name: 'Invite Field & Avatar Stack',
    category: 'inputs',
    description:
      'Overlapping avatar stack and native SwiftUI-style invite key that fluidly morphs into an email field, launching new teammates physically into the stack.',
    component: InviteFieldDemo,
    tags: ['motion', 'avatar-stack', 'invite', 'spring', 'swiftui', 'micro-interactions', 'accessible'],
  },
  {
    id: 'ai-message-feedback',
    name: 'AI Message Feedback',
    category: 'chat',
    description:
      'Compact AI chat message action bar featuring morphing copy, version switcher pagination, thumbs up/down reason sheet, and audio playback equalizer.',
    component: AIMessageFeedbackDemo,
    tags: ['ai', 'chat', 'feedback', 'actions', 'versioning', 'equalizer', 'micro-interactions'],
  },
  {
    id: 'chat-onboarding',
    name: 'Chat Onboarding',
    category: 'blocks',
    description:
      'Fluid onboarding experience that begins with a single input pill and smoothly morphs into an interactive multi-step chat flow.',
    component: ChatOnboardingDemo,
    tags: ['motion', 'chat', 'onboarding', 'multiselect', 'spring', 'interactive'],
  },
  {
    id: 'split-faq',
    name: 'Split FAQ',
    category: 'accordion',
    description:
      'Grouped FAQ that splits on click. Open question detaches into its own card while others regroup and merge back.',
    component: SplitFaqDemo,
    tags: ['motion', 'spring', 'faq', 'accordion', 'layout-animation', 'accessible'],
  },
];
