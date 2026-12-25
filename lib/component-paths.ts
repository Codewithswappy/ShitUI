const SPECIAL_KEBAB: Record<string, string> = {
  Book3D: 'book-3d',
  LiquidWaveLazy: 'liquid-wave-lazy',
  VaporSmokeText: 'vapor-smoke-text',
  MagneticScatterText: 'magnetic-scatter-text',
  ToastTabs: 'toast-tabs',
  AnimatedTab: 'animated-tab',
  SoundText: 'sound-text',
  WordMagnet: 'word-magnet',
  LiquidButton: 'liquid-button',
  LiquidTooltip: 'liquid-tooltip',
  LiquidWave: 'liquid-wave',
  LoadingSpinner: 'loading-spinner',
  FloatingNavigation: 'floating-navigation',
  DynamicIslandNav: 'dynamic-island-nav',
  InteractiveContactButton: 'interactive-contact-button',
  PremiumButton: 'premium-button',
  RetroPixelButton: 'retro-pixel-button',
  SplitFaq: 'split-faq',
  AiMessageFeedback: 'ai-message-feedback',
  InviteField: 'invite-field',
  KineticOtpInput: 'kinetic-otp-input',
};

// Convert PascalCase to kebab-case
export function pascalToKebab(str: string): string {
  if (SPECIAL_KEBAB[str]) return SPECIAL_KEBAB[str];
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

// Strip internal category folder when emitting installable/copyable UI source
// (files in components/ui/<category>/ are already kebab-case).
export function installSource(source: string): string {
  return source.replace(
    /((?:from\s+|import\(\s*)['"])@\/components\/ui\/[^/'"]+\/([\w-]+)(?=['"])/g,
    (_, prefix, name) => prefix + '@/components/ui/' + name
  );
}
