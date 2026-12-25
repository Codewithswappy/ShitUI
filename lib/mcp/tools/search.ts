import { key, type CatalogItem } from '../catalog';

const aliases: Record<string, string[]> = {
  'kinetic-otp-input': [
    'one time password',
    'one time code',
    'verification code',
    '2fa',
    'two factor authentication',
    'login',
    'passcode',
  ],
  'smart-prompt-input': ['chat input', 'message composer', 'prompt box'],
  'chat-thread': ['chatbot', 'chat interface'],
  'invite-field': ['team invite', 'invite members'],
  'chain-of-thought': ['reasoning steps'],
  'hold-to-delete': ['delete button'],
};
const stop = new Set(
  'a an the to for in i my me of and with or build create make using use want on from need please add show'.split(
    ' '
  )
);
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !stop.has(w));
const tokens = (s: string) => [
  ...new Set(words(s).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w))),
];

export function summary(item: CatalogItem) {
  const { name, title, description, tags, dependencies, category, docsUrl, cliCommand } = item;
  return { name, title, description, tags, dependencies, category, docsUrl, cliCommand };
}

export function search(items: CatalogItem[], query: string, recommend = false) {
  const group = items.filter((item) => key(item.category) === key(query));
  if (group.length && !recommend) return group;
  const terms = tokens(query);
  const phrase = key(query);
  if (!phrase) return [];
  const exactAlias = items.find((item) =>
    aliases[item.name]?.some((alias) => key(alias) === phrase)
  );
  if (exactAlias) return [exactAlias];
  const rules = recommend
    ? recipes.filter((r) => r.keywords.some((kw) => words(query).includes(kw)))
    : [];
  return items
    .map((item) => {
      const synonyms = aliases[item.name] || [];
      const title = tokens(item.name + ' ' + item.title);
      const labels = tokens([...item.tags, ...synonyms].join(' '));
      const details = tokens(item.description);
      const exact = [item.name, item.title, ...synonyms].some((s) => key(s) === phrase);
      let score = exact ? 100 : 0;
      for (const word of terms) {
        score += title.includes(word)
          ? 8
          : labels.includes(word)
            ? 5
            : details.includes(word)
              ? 1
              : 0;
      }
      for (const rule of rules) {
        const rank = rule.slugs.indexOf(item.name);
        if (rank >= 0) score += 12 - rank;
      }
      return { item, score };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.item);
}

const recipes = [
  {
    keywords: ['auth', 'otp', '2fa', 'login', 'verification'],
    slugs: ['kinetic-otp-input'],
    tip: 'Verify OTP codes on the server before redirecting.',
  },
  {
    keywords: ['ai', 'chat', 'chatbot', 'llm', 'assistant', 'bot', 'agent'],
    slugs: ['chat-thread', 'smart-prompt-input', 'ai-message-feedback', 'chain-of-thought'],
    tip: 'Connect the prompt input to your chat API and render replies in the thread.',
  },
  {
    keywords: ['invite', 'team', 'workspace', 'members'],
    slugs: ['invite-field', 'avatar'],
    tip: 'Validate membership and permissions on the server.',
  },
  {
    keywords: ['onboarding', 'saas'],
    slugs: ['chat-onboarding', 'split-faq'],
    tip: 'Offer help alongside the onboarding flow.',
  },
  {
    keywords: ['nav', 'navigation', 'header'],
    slugs: ['dynamic-island-nav', 'floating-navigation', 'animated-tab'],
    tip: 'Use links for navigation and tabs for in-page views.',
  },
  {
    keywords: ['landing', 'hero', 'marketing'],
    slugs: ['vapor-smoke-text', 'liquid-button', 'split-faq'],
    tip: 'Keep the main call to action usable with reduced motion.',
  },
];

export const tips = (goal: string) =>
  recipes.filter((r) => r.keywords.some((kw) => words(goal).includes(kw))).map((r) => r.tip);
