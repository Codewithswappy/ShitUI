export interface ComponentCredit {
  name: string;
  profession: string;
  xHandle: string;
  xUrl?: string;
  avatarUrl?: string;
}

export interface ComponentDetails {
  title: string;
  description: string;
  tags: string[];
  version: string;
  lastUpdated: string;
  related: Array<{ title: string; href: string }>;
  credit: ComponentCredit;
}

export const DEFAULT_CREDIT: ComponentCredit = {
  name: 'Swapnil Kalambe',
  profession: 'Design Engineer',
  xHandle: '@heyyswap',
  xUrl: 'https://x.com/heyyswap',
  avatarUrl:
    'https://pbs.twimg.com/profile_images/2124750293850271745/0Q6nScEE_400x400.jpg',
};

// All current and future components are created by Swapnil Kalambe
export const COMPONENT_CREDITS: Record<string, ComponentCredit> = new Proxy(
  {},
  {
    get: () => DEFAULT_CREDIT,
  }
);

export const COMPONENT_DETAILS_REGISTRY: Record<string, ComponentDetails> = {
  'hold-to-delete': {
    title: 'Hold to Delete',
    description:
      'WCAG 2.2 AA press-and-hold action pill with flowing water fill, SVG ring indicator, danger/confirm/neutral variants, custom wave colors, and smooth recede reset.',
    tags: ['Button', 'Hold', 'Delete', 'Confirm', 'Variants', 'Accessible'],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },

  'kinetic-otp-input': {
    title: 'Kinetic OTP Input',
    description:
      '6-digit verification code input with sliding magnetic focus ring, spring digit entry, paste support, and verifying/success/error shake states.',
    tags: ["Otp","Pin","Input","Auth","Spring","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },

  'invite-field': {
    title: 'Invite Field & Avatar Stack',
    description:
      'Overlapping avatar stack and native SwiftUI-style invite key that fluidly morphs into an email field, launching new teammates physically into the stack.',
    tags: ["Motion","Avatar Stack","Invite","Spring","Swiftui","Micro Interactions","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },

  'ai-message-feedback': {
    title: 'AI Message Feedback',
    description:
      'Compact AI chat message action bar featuring morphing copy, version switcher pagination, thumbs up/down reason sheet, and audio playback equalizer.',
    tags: ["Ai","Chat","Feedback","Actions","Versioning","Equalizer","Micro Interactions"],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },

  'chat-onboarding': {
    title: 'Chat Onboarding',
    description:
      'Fluid onboarding experience that begins with a single input pill and smoothly morphs into an interactive multi-step chat flow.',
    tags: ["Motion","Chat","Onboarding","Multiselect","Spring","Interactive"],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },

  'split-faq': {
    title: 'Split FAQ',
    description:
      'Grouped FAQ that splits on click. Open question detaches into its own card while others regroup and merge back.',
    tags: ['Motion', 'Spring', 'FAQ', 'Accordion', 'Layout Animation', 'Accessible'],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Toast Tabs', href: '/docs/components/toast-tabs' },
      { title: 'Dynamic Island Navigation', href: '/docs/components/dynamic-island-nav' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'liquid-wave': {
    title: 'Liquid Wave',
    description: 'A mesmerizing fluid dynamics background with interactive mouse-driven waves.',
    tags: ['Interactive', 'WebGL', 'Canvas', 'React', 'Shader'],
    version: 'v1.2.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Button', href: '/docs/components/liquid-button' },
      { title: 'Liquid Tooltip', href: '/docs/components/liquid-tooltip' },
      { title: 'Vapor Smoke Text', href: '/docs/components/vapor-smokeText' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'liquid-button': {
    title: 'Liquid Button',
    description: 'A tactile button with a liquid gooey surface effect on hover and active click.',
    tags: ['Hover', 'Gooey', 'SVG Filters', 'React', 'Motion'],
    version: 'v1.1.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Premium Button', href: '/docs/components/premium-button' },
      { title: 'Retro Pixel Button', href: '/docs/components/retro-pixel-button' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'animated-tab': {
    title: 'Animated Tab',
    description: 'A smooth, animated tab component with glassmorphism design and spring transitions.',
    tags: ['Navigation', 'Animated', 'Framer Motion', 'React', 'Tabs'],
    version: 'v1.0.4',
    lastUpdated: 'Oct 2026',
    related: [
      { title: 'Toast Tabs', href: '/docs/components/toast-tabs' },
      { title: 'Floating Navigation', href: '/docs/components/floating-navigation' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'book-3d': {
    title: 'Book 3D',
    description: 'A 3D interactive book component that flips and rotates with realistic perspective.',
    tags: ['3D', 'CSS only', 'Hover', 'Perspective', 'React'],
    version: 'v1.3.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Word Magnet', href: '/docs/components/word-magnet' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'dynamic-island-nav': {
    title: 'Dynamic Island Navigation',
    description: 'An adaptive iOS-inspired Dynamic Island navbar with fluid physics and scroll morphing.',
    tags: ['Navigation', 'Dynamic Island', 'Motion', 'React', 'Mobile Drawer'],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Floating Navigation', href: '/docs/components/floating-navigation' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'interactive-contact-button': {
    title: 'Interactive Contact Button',
    description: 'A tactile floating contact button that expands into an interactive profile card with booking and email copy.',
    tags: ['Button', 'Contact', 'Popover', 'React', 'Motion'],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Premium Button', href: '/docs/components/premium-button' },
      { title: 'Liquid Button', href: '/docs/components/liquid-button' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'floating-navigation': {
    title: 'Floating Navigation',
    description: 'A sleek floating navigation bar with fluid hover effects and animated icons.',
    tags: ['Navigation', 'Floating', 'Hover', 'React', 'Spring'],
    version: 'v1.0.8',
    lastUpdated: 'Oct 2026',
    related: [
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
      { title: 'Toast Tabs', href: '/docs/components/toast-tabs' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'liquid-tooltip': {
    title: 'Liquid Tooltip',
    description: 'A tooltip component with liquid-like spring physics that reacts to mouse velocity.',
    tags: ['Tooltip', 'Hover', 'Spring', 'Physics', 'React'],
    version: 'v1.1.2',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Button', href: '/docs/components/liquid-button' },
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'loading-spinner': {
    title: 'Loading Spinner',
    description: 'A customizable loading spinner with light/dark support and smooth deceleration physics.',
    tags: ['Loader', 'Animated', 'CSS only', 'React', 'Minimal'],
    version: 'v1.0.2',
    lastUpdated: 'Oct 2026',
    related: [
      { title: 'Vapor Smoke Text', href: '/docs/components/vapor-smokeText' },
      { title: 'Premium Button', href: '/docs/components/premium-button' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'magnetic-scattertext': {
    title: 'Magnetic Scatter Text',
    description: 'An interactive text animation that scatters on hover with magnetic spring effects.',
    tags: ['Text', 'Hover', 'Magnetic', 'Physics', 'React'],
    version: 'v1.2.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Word Magnet', href: '/docs/components/word-magnet' },
      { title: 'Sound Text', href: '/docs/components/sound-text' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'premium-button': {
    title: 'Premium Button',
    description: 'A premium tactile button with a dynamic gradient background and hover sheen effects.',
    tags: ['Button', 'Gradient', 'Hover', 'CSS only', 'React'],
    version: 'v1.0.5',
    lastUpdated: 'Oct 2026',
    related: [
      { title: 'Retro Pixel Button', href: '/docs/components/retro-pixel-button' },
      { title: 'Liquid Button', href: '/docs/components/liquid-button' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'retro-pixel-button': {
    title: 'Retro Pixel Button',
    description: 'A retro-styled animated arcade button with a sliding pixel block and stepped transitions.',
    tags: ['Retro', 'Pixel', 'CSS only', 'Hover', 'React'],
    version: 'v1.1.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Premium Button', href: '/docs/components/premium-button' },
      { title: 'Liquid Button', href: '/docs/components/liquid-button' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'sound-text': {
    title: 'Sound Text',
    description: 'An interactive text animation that plays generated musical audio frequencies on hover.',
    tags: ['Audio', 'Web Audio API', 'Interactive', 'React', 'Hover'],
    version: 'v1.0.3',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Magnetic Scatter Text', href: '/docs/components/magnetic-scatterText' },
      { title: 'Vapor Smoke Text', href: '/docs/components/vapor-smokeText' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'toast-tabs': {
    title: 'Toast Tabs',
    description: 'A tab switching component that displays content like a toast message with avatar morphing.',
    tags: ['Navigation', 'Tabs', 'Toast', 'Framer Motion', 'React'],
    version: 'v1.2.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
      { title: 'Floating Navigation', href: '/docs/components/floating-navigation' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'vapor-smoketext': {
    title: 'Vapor Smoke Text',
    description: 'A smoky text animation with blur and spring effects that creates an ethereal appearance.',
    tags: ['Text', 'Animated', 'Canvas', 'Blur', 'React'],
    version: 'v1.1.4',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Sound Text', href: '/docs/components/sound-text' },
      { title: 'Magnetic Scatter Text', href: '/docs/components/magnetic-scatterText' },
    ],
    credit: DEFAULT_CREDIT,
  },
  'word-magnet': {
    title: 'Word Magnet',
    description: 'Words are repelled by the cursor and snap back with physical spring animations.',
    tags: ['Physics', 'Spring', 'Hover', 'Interactive', 'React'],
    version: 'v1.0.8',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Magnetic Scatter Text', href: '/docs/components/magnetic-scatterText' },
      { title: 'Book 3D', href: '/docs/components/book-3d' },
    ],
    credit: DEFAULT_CREDIT,
  },

  // AI Elements Registry Entries
  'action-confirmation': {
    title: 'Action Confirmation',
    description: 'Interactive human-in-the-loop approval card for confirming or rejecting sensitive AI tool actions.',
    tags: ["AI","Approval","Confirmation","Tool","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Tool Call Inspector","href":"/docs/components/tool-call-inspector"},{"title":"Command Terminal","href":"/docs/components/command-terminal"}],
    credit: DEFAULT_CREDIT,
  },

  'activity-trace': {
    title: 'Activity Trace',
    description: 'Collapsible timeline trace for displaying nested agent steps, durations, and streaming status.',
    tags: ["AI","Trace","Timeline","Collapsible","Streaming"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Live Task Row","href":"/docs/components/live-task-row"},{"title":"Chain of Thought","href":"/docs/components/chain-of-thought"}],
    credit: DEFAULT_CREDIT,
  },

  'avatar': {
    title: 'Avatar',
    description: 'Adaptive user and AI assistant avatar with status ring, fallback initials, and avatar group counts.',
    tags: ["Avatar","Identity","Badge","Group","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Chat Message","href":"/docs/components/chat-message"},{"title":"Message Bubble","href":"/docs/components/message-bubble"}],
    credit: DEFAULT_CREDIT,
  },

  'chain-of-thought': {
    title: 'Chain of Thought',
    description: 'Structured multi-step reasoning chain with collapsible tool badges and search previews.',
    tags: ["AI","Reasoning","Steps","Collapsible","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Reasoning Trace","href":"/docs/components/reasoning-trace"},{"title":"Activity Trace","href":"/docs/components/activity-trace"}],
    credit: DEFAULT_CREDIT,
  },

  'chat-message': {
    title: 'Chat Message',
    description: 'Composable chat message container with role alignment, avatar anchoring, and footer actions.',
    tags: ["AI","Chat","Message","Actions","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Message Bubble","href":"/docs/components/message-bubble"},{"title":"Chat Thread","href":"/docs/components/chat-thread"}],
    credit: DEFAULT_CREDIT,
  },

  'chat-thread': {
    title: 'Chat Thread',
    description: 'Full-height conversational thread layout with header, empty state, auto-scrolling viewport, and composer.',
    tags: ["AI","Chat","Thread","Layout","Streaming"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Message Scroller","href":"/docs/components/message-scroller"},{"title":"Smart Prompt Input","href":"/docs/components/smart-prompt-input"}],
    credit: DEFAULT_CREDIT,
  },

  'code-block': {
    title: 'Code Block',
    description: 'Syntax-highlighted code block with diff lines, line numbers, wrap toggle, download, and copy.',
    tags: ["Code","Syntax","Diff","Copy","Collapsible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Command Terminal","href":"/docs/components/command-terminal"},{"title":"Error Stack Trace","href":"/docs/components/error-stack-trace"}],
    credit: DEFAULT_CREDIT,
  },

  'command-terminal': {
    title: 'Command Terminal',
    description: 'Streaming shell command trace with live output, exit-code error states, and copyable terminal output.',
    tags: ["AI","Terminal","CLI","Streaming","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Code Block","href":"/docs/components/code-block"},{"title":"Test Suite Results","href":"/docs/components/test-suite-results"}],
    credit: DEFAULT_CREDIT,
  },

  'context-token-meter': {
    title: 'Context Token Meter',
    description: 'Interactive context window usage meter with segmented category breakdown and hover card.',
    tags: ["AI","Tokens","Context","Meter","HoverCard"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Model Effort Selector","href":"/docs/components/model-effort-selector"},{"title":"Inline Citation","href":"/docs/components/inline-citation"}],
    credit: DEFAULT_CREDIT,
  },

  'conversation-checkpoint': {
    title: 'Conversation Checkpoint',
    description: 'Conversation branch marker allowing users to restore thread state back to an earlier turn.',
    tags: ["AI","Checkpoint","Restore","Thread","Marker"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Marker","href":"/docs/components/marker"},{"title":"Chat Thread","href":"/docs/components/chat-thread"}],
    credit: DEFAULT_CREDIT,
  },

  'dropdown-menu': {
    title: 'Dropdown Menu',
    description: 'Accessible floating menu with keyboard navigation, nested submenus, checkboxes, and radio groups.',
    tags: ["Menu","Dropdown","Submenu","Keyboard","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Model Effort Selector","href":"/docs/components/model-effort-selector"},{"title":"Avatar","href":"/docs/components/avatar"}],
    credit: DEFAULT_CREDIT,
  },

  'error-stack-trace': {
    title: 'Error Stack Trace',
    description: 'Expandable runtime error card with parsed stack frames, file paths, and internal frame filtering.',
    tags: ["AI","Error","StackTrace","Debug","Collapsible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Test Suite Results","href":"/docs/components/test-suite-results"},{"title":"Command Terminal","href":"/docs/components/command-terminal"}],
    credit: DEFAULT_CREDIT,
  },

  'execution-plan': {
    title: 'Execution Plan',
    description: 'Step-by-step agent execution plan with progress counters, live running status, and collapsible details.',
    tags: ["AI","Plan","Steps","Streaming","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Task Queue","href":"/docs/components/task-queue"},{"title":"Live Task Row","href":"/docs/components/live-task-row"}],
    credit: DEFAULT_CREDIT,
  },

  'file-diff-tree': {
    title: 'File Diff Tree',
    description: 'Interactive file-system tree displaying agent-modified, added, and deleted files with diff indicators.',
    tags: ["AI","Files","Tree","Diff","Collapsible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Code Block","href":"/docs/components/code-block"},{"title":"Live Task Row","href":"/docs/components/live-task-row"}],
    credit: DEFAULT_CREDIT,
  },

  'inline-citation': {
    title: 'Inline Citation',
    description: 'Compact inline source badge with multi-slide hover card, domain favicons, and keyboard navigation.',
    tags: ["AI","Citation","Sources","HoverCard","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Source Links","href":"/docs/components/source-links"},{"title":"Context Token Meter","href":"/docs/components/context-token-meter"}],
    credit: DEFAULT_CREDIT,
  },

  'live-task-row': {
    title: 'Live Task Row',
    description: 'Streaming agent task row with sequential step progression, file pills, and smooth collapse-on-complete.',
    tags: ["AI","Task","Streaming","Trace","Steps"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Activity Trace","href":"/docs/components/activity-trace"},{"title":"Execution Plan","href":"/docs/components/execution-plan"}],
    credit: DEFAULT_CREDIT,
  },

  'marker': {
    title: 'Marker',
    description: 'Inline conversation marker supporting default, bordered, labeled separator, shimmer status, and link variants.',
    tags: ["AI","Marker","Separator","Status","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Conversation Checkpoint","href":"/docs/components/conversation-checkpoint"},{"title":"Activity Trace","href":"/docs/components/activity-trace"}],
    credit: DEFAULT_CREDIT,
  },

  'message-bubble': {
    title: 'Message Bubble',
    description: 'Clean message bubble with sender/receiver alignment, grouping, reactions, and timestamps.',
    tags: ["Chat","Bubble","Reactions","Group","UI"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Chat Message","href":"/docs/components/chat-message"},{"title":"Message Scroller","href":"/docs/components/message-scroller"}],
    credit: DEFAULT_CREDIT,
  },

  'message-scroller': {
    title: 'Message Scroller',
    description: 'Smart auto-scrolling message viewport with sticky-bottom detection and jump-to-latest pill.',
    tags: ["Chat","Scroll","Viewport","Streaming","UX"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Chat Thread","href":"/docs/components/chat-thread"},{"title":"Message Bubble","href":"/docs/components/message-bubble"}],
    credit: DEFAULT_CREDIT,
  },

  'model-effort-selector': {
    title: 'Model Effort Selector',
    description: 'Model and reasoning-effort picker with provider icons, capability tags, and keyboard search.',
    tags: ["AI","Model","Selector","Effort","Dropdown"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Smart Prompt Input","href":"/docs/components/smart-prompt-input"},{"title":"Context Token Meter","href":"/docs/components/context-token-meter"}],
    credit: DEFAULT_CREDIT,
  },

  'prompt-suggestions': {
    title: 'Prompt Suggestions',
    description: 'Clickable starter prompt chips and compact follow-up suggestions with horizontal edge-fade scrolling.',
    tags: ["AI","Prompts","Suggestions","Chips","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Smart Prompt Input","href":"/docs/components/smart-prompt-input"},{"title":"Chat Thread","href":"/docs/components/chat-thread"}],
    credit: DEFAULT_CREDIT,
  },

  'reasoning-trace': {
    title: 'Reasoning Trace',
    description: 'Collapsible AI thinking block with live word streaming, duration timer, and step-by-step trace.',
    tags: ["AI","Reasoning","Thinking","Streaming","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Chain of Thought","href":"/docs/components/chain-of-thought"},{"title":"Thinking Orb","href":"/docs/components/thinking-orb"}],
    credit: DEFAULT_CREDIT,
  },

  'smart-prompt-input': {
    title: 'Smart Prompt Input',
    description: 'Auto-resizing AI prompt composer with slash commands, @mentions, horizontal attachments, and stop state.',
    tags: ["AI","Input","Composer","Mentions","Attachments"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Prompt Suggestions","href":"/docs/components/prompt-suggestions"},{"title":"Model Effort Selector","href":"/docs/components/model-effort-selector"}],
    credit: DEFAULT_CREDIT,
  },

  'source-links': {
    title: 'Source Links',
    description: 'Collapsible cited-sources bar with stacked domain favicons and expandable reference list.',
    tags: ["AI","Sources","Citations","Links","Collapsible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Inline Citation","href":"/docs/components/inline-citation"},{"title":"Chat Thread","href":"/docs/components/chat-thread"}],
    credit: DEFAULT_CREDIT,
  },

  'status-badge': {
    title: 'Status Badge',
    description: 'Compact semantic status pill for agent states, counts, links, and metadata labels.',
    tags: ["Badge","Pill","Status","UI","Accessible"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Marker","href":"/docs/components/marker"},{"title":"Source Links","href":"/docs/components/source-links"}],
    credit: DEFAULT_CREDIT,
  },

  'subagent-run': {
    title: 'Subagent Run',
    description: 'Nested subagent execution trace displaying delegated task, model pill, tool calls, and final output.',
    tags: ["AI","Subagent","Agent","Trace","Tools"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Tool Call Inspector","href":"/docs/components/tool-call-inspector"},{"title":"Activity Trace","href":"/docs/components/activity-trace"}],
    credit: DEFAULT_CREDIT,
  },

  'task-queue': {
    title: 'Task Queue',
    description: 'Agent todo queue split into collapsible To do and Completed sections with live shimmer progress.',
    tags: ["AI","Queue","Todos","Streaming","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Execution Plan","href":"/docs/components/execution-plan"},{"title":"Live Task Row","href":"/docs/components/live-task-row"}],
    credit: DEFAULT_CREDIT,
  },

  'test-suite-results': {
    title: 'Test Suite Results',
    description: 'Test runner trace summarizing passed and failed suites with expandable failure stack traces.',
    tags: ["AI","Tests","Suites","Errors","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Error Stack Trace","href":"/docs/components/error-stack-trace"},{"title":"Command Terminal","href":"/docs/components/command-terminal"}],
    credit: DEFAULT_CREDIT,
  },

  'thinking-orb': {
    title: 'Thinking Orb',
    description: 'Animated AI presence orb with 9 distinct particle states and optional cursor gravity.',
    tags: ["AI","Orb","Canvas","Particle","Animation"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Reasoning Trace","href":"/docs/components/reasoning-trace"},{"title":"Live Task Row","href":"/docs/components/live-task-row"}],
    credit: DEFAULT_CREDIT,
  },

  'tool-call-inspector': {
    title: 'Tool Call Inspector',
    description: 'Collapsible tool-call inspector with input/output JSON payloads, approval flow, and error states.',
    tags: ["AI","Tools","Inspector","JSON","Trace"],
    version: 'v1.0.0',
    lastUpdated: 'Dec 2026',
    related: [{"title":"Action Confirmation","href":"/docs/components/action-confirmation"},{"title":"Subagent Run","href":"/docs/components/subagent-run"}],
    credit: DEFAULT_CREDIT,
  },
};

export function normalizeSlug(pathnameOrSlug?: string): string {
  if (!pathnameOrSlug) return '';
  const segments = pathnameOrSlug.split('/').filter(Boolean);
  const raw = segments[segments.length - 1] || '';
  return raw.toLowerCase().replace(/[-_]/g, '');
}

export function getComponentDetails(pathnameOrSlug?: string): ComponentDetails {
  const norm = normalizeSlug(pathnameOrSlug);
  
  // Direct key lookup by normalized slug
  for (const [key, details] of Object.entries(COMPONENT_DETAILS_REGISTRY)) {
    if (key.toLowerCase().replace(/[-_]/g, '') === norm) {
      return details;
    }
  }

  // Fallback defaults for general guides or unlisted components
  return {
    title: 'Component',
    description: 'Explore interactive states, props, and installation for this component.',
    tags: ['React', 'TypeScript', 'Tailwind', 'Interactive'],
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/docs/components/liquid-wave' },
      { title: 'Animated Tab', href: '/docs/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  };
}

export function getComponentCredit(pathnameOrSlug?: string): ComponentCredit {
  const details = getComponentDetails(pathnameOrSlug);
  return details.credit;
}
