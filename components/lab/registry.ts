import React from 'react';
import AIMessageFeedbackDemo from './drafts/ai-message-feedback';
import SplitFaqDemo from './drafts/SplitFaq';
import ChatOnboardingDemo from './drafts/ChatOnboarding';
import InviteFieldDemo from './drafts/inviteField';
import PromptActionBarDemo from './drafts/PromptActionBar';
import HoldToConfirmDemo from './drafts/HoldToConfirm';
import PricingSliderDemo from './drafts/PricingSlider';
import KineticOtpInputDemo from './drafts/KineticOtpInput';
import BentoStatusPillDemo from './drafts/BentoStatusPill';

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
    id: 'prompt-action-bar',
    name: 'Prompt Action Bar',
    category: 'ai',
    description:
      'Floating AI command composer with suggestion chips, expanding textarea, inline model selector, attachment chips, and morphing submit/stop button.',
    component: PromptActionBarDemo,
    tags: ['ai', 'prompt', 'chat', 'composer', 'motion', 'accessible'],
  },
  {
    id: 'hold-to-confirm',
    name: 'Hold to Confirm',
    category: 'buttons',
    description:
      'Tactile press-and-hold destructive action pill with 60fps progress fill, SVG ring indicator, elastic snap-back, and undoable confirmation.',
    component: HoldToConfirmDemo,
    tags: ['button', 'hold', 'confirm', 'destructive', 'micro-interactions', 'accessible'],
  },
  {
    id: 'pricing-slider',
    name: 'Kinetic Pricing Slider',
    category: 'blocks',
    description:
      'Interactive SaaS pricing calculator with rolling NumberFlow digits, monthly/annual sliding toggle, custom range slider, and dynamic tier features.',
    component: PricingSliderDemo,
    tags: ['pricing', 'slider', 'number-flow', 'motion', 'saas', 'interactive'],
  },
  {
    id: 'kinetic-otp-input',
    name: 'Kinetic OTP Input',
    category: 'inputs',
    description:
      '6-digit verification code input with sliding magnetic focus ring, spring digit entry, paste support, and verifying/success/error shake states.',
    component: KineticOtpInputDemo,
    tags: ['otp', 'pin', 'input', 'auth', 'spring', 'accessible'],
  },
  {
    id: 'bento-status-pill',
    name: 'Bento Status Pill',
    category: 'blocks',
    description:
      'Compact live status pill that smoothly expands into an interactive mini-bento card with task checklist, auto-sync switch, and uptime metrics.',
    component: BentoStatusPillDemo,
    tags: ['bento', 'status', 'pill', 'popover', 'spring', 'interactive'],
  },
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
