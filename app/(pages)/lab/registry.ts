import React from 'react';
import AIMessageFeedbackDemo from './drafts/ai-message-feedback';
import SplitFaqDemo from './drafts/SplitFaq';
import ChatOnboardingDemo from './drafts/ChatOnboarding';
import InviteFieldDemo from './drafts/inviteField';
import PromptActionBarDemo from './drafts/PromptActionBar';
import HoldToDeleteDemo from './drafts/hold-to-delete';
import PricingSliderDemo from './drafts/PricingSlider';
import KineticOtpInputDemo from './drafts/KineticOtpInput';
import BentoStatusPillDemo from './drafts/BentoStatusPill';
import ReasoningTraceDemo from './drafts/ai-elements/ReasoningTrace';
import SmartPromptInputDemo from './drafts/ai-elements/SmartPromptInput';
import ScrubSliderDemo from './drafts/ScrubSlider';
import PlanSwitchDemo from './drafts/PlanSwitch';
import StackedCardDeckDemo from './drafts/StackedCardDeck';
import SnowCapDemo from './drafts/SnowCap';
import ChainOfThoughtDemo from './drafts/ai-elements/ChainOfThought';
import ToolCallDemo from './drafts/ai-elements/ToolCallInspector';
import ConfirmationDemo from './drafts/ai-elements/ActionConfirmation';
import PlanDemo from './drafts/ai-elements/ExecutionPlan';
import QueueDemo from './drafts/ai-elements/TaskQueue';
import TaskDemo from './drafts/ai-elements/LiveTaskRow';
import SubagentDemo from './drafts/ai-elements/SubagentRun';
import TerminalDemo from './drafts/ai-elements/CommandTerminal';
import TestResultsDemo from './drafts/ai-elements/TestSuiteResults';
import StackTraceDemo from './drafts/ai-elements/ErrorStackTrace';
import FileTreeDemo from './drafts/ai-elements/FileDiffTree';
import CheckpointDemo from './drafts/ai-elements/ConversationCheckpoint';
import MarkerDemo from './drafts/ai-elements/Marker';
import ContextWindowDemo from './drafts/ai-elements/ContextTokenMeter';
import InlineCitationDemo from './drafts/ai-elements/InlineCitation';
import SourcesDemo from './drafts/ai-elements/SourceLinks';
import ModelSelectorDemo from './drafts/ai-elements/ModelEffortSelector';
import DropdownMenuDemo from './drafts/ai-elements/DropdownMenu';
import SuggestionDemo from './drafts/ai-elements/PromptSuggestions';
import ChatThreadDemo from './drafts/ai-elements/ChatThread';
import TraceDemo from './drafts/ai-elements/ActivityTrace';
import CodeBlockDemo from './drafts/ai-elements/CodeBlock';
import BadgeDemo from './drafts/ai-elements/StatusBadge';
import ThinkingOrbDemo from './drafts/ai-elements/ThinkingOrb';
import MessageScrollerDemo from './drafts/ai-elements/MessageScroller';
import ChatMessageDemo from './drafts/ai-elements/ChatMessage';
import MessageBubbleDemo from './drafts/ai-elements/MessageBubble';
import AvatarDemo from './drafts/ai-elements/Avatar';
import SpecialDrop from './drafts/specialdrop';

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
    id: 'special-drop',
    name: 'Special Drop (26 AI Elements)',
    category: 'ai',
    description: 'Full-viewport 3-row infinite horizontal marquee showcasing all 26 AI Elements demos simultaneously.',
    component: SpecialDrop,
    tags: ['christmas', 'drop', 'marquee', 'ai-elements', 'showcase'],
  },
  {
    id: 'thinking-orb',
    name: 'Thinking Orb',
    category: 'ai',
    description: 'Zero-dependency animated AI status orb with 9 hand-tuned states, 20/32/64px scales, light/dark tuning, and cursor gravity.',
    component: ThinkingOrbDemo,
    tags: ['orb', 'thinking', 'canvas', 'status', 'cursor-gravity'],
  },
  {
    id: 'activity-trace',
    name: 'Activity Trace',
    category: 'ai',
    description: 'Composable timeline rows (TraceLine, TraceCollapsible, TraceIcon, TraceTitle) for agent steps, links, and nested details.',
    component: TraceDemo,
    tags: ['trace', 'timeline', 'collapsible', 'primitive', 'accessible'],
  },
  {
    id: 'code-block',
    name: 'Code Block',
    category: 'ai',
    description: 'Compact code and telemetry snippet viewer with filename header and one-click copy.',
    component: CodeBlockDemo,
    tags: ['code', 'snippet', 'copy', 'primitive'],
  },
  {
    id: 'status-badge',
    name: 'Status Badge',
    category: 'ai',
    description: 'Semantic pill badge with default, secondary, outline, success, and destructive variants.',
    component: BadgeDemo,
    tags: ['badge', 'pill', 'status', 'primitive'],
  },
  {
    id: 'chat-thread',
    name: 'Chat Thread & Scroller',
    category: 'ai',
    description: 'Full Chat thread composed from MessageScroller, Message, Bubble, and SmartPromptInput.',
    component: ChatThreadDemo,
    tags: ['chat', 'message', 'scroller', 'composable'],
  },
  {
    id: 'message-scroller',
    name: 'Message Scroller',
    category: 'ai',
    description: 'Auto-scrolling conversation viewport with scrollAnchor support and floating jump-to-bottom button.',
    component: MessageScrollerDemo,
    tags: ['scroller', 'chat', 'primitive', 'accessible'],
  },
  {
    id: 'chat-message',
    name: 'Chat Message',
    category: 'ai',
    description: 'Turn container (Message, MessageContent, MessageActions, MessageCopyButton) for user and assistant turns.',
    component: ChatMessageDemo,
    tags: ['message', 'chat', 'primitive', 'copy'],
  },
  {
    id: 'message-bubble',
    name: 'Message Bubble',
    category: 'ai',
    description: 'Conversational bubble surface with 7 variants, grouping, reactions, and polymorphic render support.',
    component: MessageBubbleDemo,
    tags: ['bubble', 'chat', 'primitive', 'reactions'],
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'ai',
    description: 'User and agent avatar with sm/default/lg sizes, automatic fallback, status badge, and AvatarGroup.',
    component: AvatarDemo,
    tags: ['avatar', 'badge', 'group', 'primitive'],
  },
  {
    id: 'chain-of-thought',
    name: 'Chain of Thought',
    category: 'ai',
    description: 'Collapsible research summary that expands into nested Trace steps, CodeBlock logs, and Badge results.',
    component: ChainOfThoughtDemo,
    tags: ['chain-of-thought', 'trace', 'accessible'],
  },
  {
    id: 'tool-call-inspector',
    name: 'Tool Call Inspector',
    category: 'ai',
    description: 'Tool invocation row with running/success/error status, duration, and collapsible JSON input/output.',
    component: ToolCallDemo,
    tags: ['tool', 'json', 'collapsible'],
  },
  {
    id: 'action-confirmation',
    name: 'Action Confirmation',
    category: 'ai',
    description: 'Approve or deny prompt before a sensitive command or tool call executes.',
    component: ConfirmationDemo,
    tags: ['confirmation', 'approval', 'accessible'],
  },
  {
    id: 'dropdown-menu',
    name: 'Dropdown Menu',
    category: 'ai',
    description: 'Accessible single-select and action menu with crisp shadow, typeahead, and trigger-origin motion.',
    component: DropdownMenuDemo,
    tags: ['dropdown', 'menu', 'primitive', 'accessible'],
  },
  {
    id: 'execution-plan',
    name: 'Execution Plan',
    category: 'ai',
    description: 'Multi-step execution plan with animated progress bar and active/completed step states.',
    component: PlanDemo,
    tags: ['plan', 'progress', 'steps'],
  },
  {
    id: 'task-queue',
    name: 'Task Queue',
    category: 'ai',
    description: 'Todo queue split into remaining items and a collapsible completed list.',
    component: QueueDemo,
    tags: ['queue', 'todo', 'tasks'],
  },
  {
    id: 'live-task-row',
    name: 'Live Task Row',
    category: 'ai',
    description: 'Compact task row with elapsed time and expandable execution logs.',
    component: TaskDemo,
    tags: ['task', 'logs', 'streaming'],
  },
  {
    id: 'subagent-run',
    name: 'Subagent Run',
    category: 'ai',
    description: 'Delegated subagent card displaying role, tools used, and final summary.',
    component: SubagentDemo,
    tags: ['subagent', 'delegation', 'agent'],
  },
  {
    id: 'command-terminal',
    name: 'Command Terminal',
    category: 'ai',
    description: 'Compact command output viewer with exit code badge and one-click copy.',
    component: TerminalDemo,
    tags: ['terminal', 'cli', 'logs'],
  },
  {
    id: 'test-suite-results',
    name: 'Test Suite Results',
    category: 'ai',
    description: 'Pass/fail test suite summary with expandable test cases and assertion errors.',
    component: TestResultsDemo,
    tags: ['tests', 'results', 'ci'],
  },
  {
    id: 'error-stack-trace',
    name: 'Error Stack Trace',
    category: 'ai',
    description: 'Failed tool or runtime error line built on Trace with collapsible call-stack frames.',
    component: StackTraceDemo,
    tags: ['error', 'stack-trace', 'debug'],
  },
  {
    id: 'file-diff-tree',
    name: 'File Diff Tree',
    category: 'ai',
    description: 'Interactive folder/file tree highlighting added, modified, and deleted file edits.',
    component: FileTreeDemo,
    tags: ['files', 'tree', 'diff'],
  },
  {
    id: 'conversation-checkpoint',
    name: 'Conversation Checkpoint',
    category: 'ai',
    description: 'Restore-point divider with timestamp and instant restore feedback.',
    component: CheckpointDemo,
    tags: ['checkpoint', 'restore', 'history'],
  },
  {
    id: 'marker',
    name: 'Marker',
    category: 'ai',
    description: 'Inline status, bordered row, live shimmer, and labeled separator markers.',
    component: MarkerDemo,
    tags: ['marker', 'status', 'separator'],
  },
  {
    id: 'context-token-meter',
    name: 'Context Token Meter',
    category: 'ai',
    description: 'Context window usage bar with system, message, and tool token breakdown.',
    component: ContextWindowDemo,
    tags: ['context', 'tokens', 'meter'],
  },
  {
    id: 'inline-citation',
    name: 'Inline Citation',
    category: 'ai',
    description: 'Numbered inline [1] badge revealing source title, excerpt, and link on hover/focus.',
    component: InlineCitationDemo,
    tags: ['citation', 'sources', 'accessible'],
  },
  {
    id: 'source-links',
    name: 'Source Links',
    category: 'ai',
    description: 'Compact source link pills with domain tags and +N more expansion.',
    component: SourcesDemo,
    tags: ['sources', 'links', 'citations'],
  },
  {
    id: 'model-effort-selector',
    name: 'Model & Effort Selector',
    category: 'ai',
    description: 'Model dropdown paired with a sliding reasoning-effort pill switcher.',
    component: ModelSelectorDemo,
    tags: ['model', 'effort', 'selector'],
  },
  {
    id: 'prompt-suggestions',
    name: 'Prompt Suggestions',
    category: 'ai',
    description: 'One-click follow-up prompt chips with subtle hover and tap micro-motion.',
    component: SuggestionDemo,
    tags: ['suggestions', 'prompts', 'chips'],
  },
  {
    id: 'reasoning-trace',
    name: 'Reasoning Trace',
    category: 'ai',
    description:
      'Collapsible AI thinking accordion with live shimmer, step-by-step animated checkmarks, elapsed timer, and smooth summary collapse.',
    component: ReasoningTraceDemo,
    tags: ['ai', 'reasoning', 'thinking', 'accordion', 'motion', 'streaming'],
  },
  {
    id: 'smart-prompt-input',
    name: 'Smart Prompt Input',
    category: 'ai',
    description:
      'AI command composer with /command and @mention floating pill popovers, springy attachment chips, and morphing send/stop button.',
    component: SmartPromptInputDemo,
    tags: ['ai', 'prompt', 'input', 'commands', 'mentions', 'composer'],
  },
  {
    id: 'scrub-slider',
    name: 'Scrub Slider',
    category: 'inputs',
    description:
      'Elastic range slider with drag-velocity thumb squishing, tilting floating value pill, and proximity-scaling tick marks.',
    component: ScrubSliderDemo,
    tags: ['slider', 'scrub', 'velocity', 'spring', 'tactile', 'accessible'],
  },
  {
    id: 'plan-switch',
    name: 'Plan Switch & Odometer',
    category: 'blocks',
    description:
      'Tactile Monthly/Yearly sliding pill toggle paired with vertical rolling OdometerNumber digit transitions across pricing tiers.',
    component: PlanSwitchDemo,
    tags: ['pricing', 'toggle', 'odometer', 'numbers', 'saas', 'motion'],
  },
  {
    id: 'stacked-card-deck',
    name: 'Stacked Card Deck',
    category: 'blocks',
    description:
      'Interactive 4-card stack that fans out on hover and lets you drag, flick, or click the top card to cycle through with spring physics.',
    component: StackedCardDeckDemo,
    tags: ['cards', 'deck', 'stack', 'drag', 'swipe', 'spring'],
  },
  {
    id: 'snow-cap',
    name: 'Snow Cap Wrapper',
    category: 'effects',
    description:
      'Reusable seasonal wrapper that rests an organic dimensional snow drift with twinkling frost sparkles on top of any button, badge, or card.',
    component: SnowCapDemo,
    tags: ['winter', 'snow', 'seasonal', 'wrapper', 'badge', 'button'],
  },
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
    id: 'hold-to-delete',
    name: 'Hold to Delete',
    category: 'buttons',
    description:
      'Tactile press-and-hold delete pill with calm flowing water fill, SVG ring indicator, undo recede animation, and WCAG 2.2 AA accessibility.',
    component: HoldToDeleteDemo,
    tags: ['button', 'hold', 'delete', 'destructive', 'micro-interactions', 'accessible'],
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
