import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { COMPONENT_DETAILS_REGISTRY } from '@/components/new-design-components/component-credits-data';

export const MCP_PROTOCOL_VERSION = '2025-03-26';
export const MCP_SERVER_INFO = {
  name: 'shitui-mcp',
  version: '1.1.0',
} as const;

const BASE_DOCS_URL = 'https://shitui.in/docs/components';
const REGISTRY_DIR = path.resolve(process.cwd(), 'public/r');
const DOCS_DIR = path.resolve(process.cwd(), 'content/docs/components');
const DATA_DIR = path.resolve(process.cwd(), 'data');

function normalizeComponentSlug(val: unknown): unknown {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  if (!trimmed || /[/\\%\0]|\.\./.test(trimmed)) return trimmed;
  return trimmed
    .replace(/\.(json|mdx)$/i, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

// Strict allowlist slug format after safe case/kebab normalization
const SafeSlugSchema = z.preprocess(
  normalizeComponentSlug,
  z
    .string()
    .trim()
    .min(1, 'Component name is required')
    .max(80, 'Component name is too long')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid component slug format')
);

const emptyToUndefined = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

const SafeHexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color (expected 6-digit hex like #3a7bff)');

const ListComponentsArgsSchema = z.object({
  category: z.preprocess(emptyToUndefined, z.string().trim().max(40).optional()),
});

const SearchComponentsArgsSchema = z.object({
  query: z.string().trim().min(1, 'Query is required').max(100, 'Query is too long'),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(25).optional().default(10)
  ),
});

const GetComponentArgsSchema = z.object({
  name: SafeSlugSchema,
  accentColor: z.preprocess(emptyToUndefined, SafeHexColorSchema.optional()),
});

const GetComponentDocsArgsSchema = z.object({
  name: SafeSlugSchema,
});

const RecommendStackArgsSchema = z.object({
  goal: z.string().trim().min(2, 'Goal is required').max(200, 'Goal is too long'),
  maxItems: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(6).optional().default(4)
  ),
});

const CheckProjectSetupArgsSchema = z.object({
  dependencies: z
    .record(z.string().max(80), z.string().max(40))
    .refine((obj) => Object.keys(obj).length <= 150, 'Too many dependencies')
    .optional()
    .default({}),
  tailwindVersion: z.preprocess(
    emptyToUndefined,
    z.enum(['3', '4', 'unknown']).optional().default('unknown')
  ),
});

const WhatsNewArgsSchema = z.object({
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(10).optional().default(2)
  ),
});

const PromptGetArgsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  arguments: z.record(z.string().max(40), z.string().max(120)).optional().default({}),
});

interface RegistryItemSummary {
  name: string;
  type?: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
}

interface RegistryManifest {
  name?: string;
  homepage?: string;
  items?: RegistryItemSummary[];
}

interface RegistryComponentFile {
  path: string;
  content: string;
  type: string;
  target?: string;
}

interface RegistryComponentPayload extends RegistryItemSummary {
  files?: RegistryComponentFile[];
}

interface ChangelogData {
  versions?: Array<{
    version: string;
    date: string;
    latest?: boolean;
    highlights?: string[];
    groups?: Array<{ title: string; entries: string[] }>;
  }>;
}

function resolveContainedPath(baseDir: string, fileName: string): string | null {
  if (!fileName || fileName.includes('\0') || fileName.includes('..') || fileName.includes('\\')) {
    return null;
  }
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

function loadRegistryManifest(): RegistryManifest {
  const manifestPath = resolveContainedPath(REGISTRY_DIR, 'registry.json');
  if (!manifestPath || !fs.existsSync(manifestPath)) {
    return { items: [] };
  }
  const raw = fs.readFileSync(manifestPath, 'utf-8');
  return JSON.parse(raw) as RegistryManifest;
}

function getAllowedComponentNames(): Set<string> {
  const manifest = loadRegistryManifest();
  return new Set((manifest.items || []).map((item) => item.name.toLowerCase()));
}

function readRegistryComponent(slug: string): RegistryComponentPayload | null {
  const allowed = getAllowedComponentNames();
  if (!allowed.has(slug)) {
    return null;
  }
  const targetPath = resolveContainedPath(REGISTRY_DIR, `${slug}.json`);
  if (!targetPath || !fs.existsSync(targetPath)) {
    return null;
  }
  const raw = fs.readFileSync(targetPath, 'utf-8');
  return JSON.parse(raw) as RegistryComponentPayload;
}

function readComponentDocs(slug: string): string | null {
  const allowed = getAllowedComponentNames();
  if (!allowed.has(slug)) {
    return null;
  }

  const directPath = resolveContainedPath(DOCS_DIR, `${slug}.mdx`);
  if (directPath && fs.existsSync(directPath)) {
    return fs.readFileSync(directPath, 'utf-8');
  }

  if (!fs.existsSync(DOCS_DIR)) return null;
  const candidates = [slug, slug.replace(/-lazy$/, '')];
  const mdxFiles = fs.readdirSync(DOCS_DIR).filter((f) => f.endsWith('.mdx'));

  for (const candidate of candidates) {
    const matched = mdxFiles.find((file) => {
      const normalized = normalizeComponentSlug(path.basename(file, '.mdx'));
      return normalized === candidate || normalized === candidate.replace(/-/g, '');
    });
    if (matched) {
      const safePath = resolveContainedPath(DOCS_DIR, matched);
      if (safePath && fs.existsSync(safePath)) {
        return fs.readFileSync(safePath, 'utf-8');
      }
    }
  }

  return null;
}

function loadChangelog(): ChangelogData {
  const changelogPath = resolveContainedPath(DATA_DIR, 'changelog.json');
  if (!changelogPath || !fs.existsSync(changelogPath)) {
    return { versions: [] };
  }
  const raw = fs.readFileSync(changelogPath, 'utf-8');
  return JSON.parse(raw) as ChangelogData;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function applyBrandAccentColor(
  files: RegistryComponentFile[],
  accentColor: string
): { files: RegistryComponentFile[]; replacements: number } {
  let replacements = 0;
  const normalizedHex = accentColor.toLowerCase();
  const updated = files.map((file) => {
    let next = file.content;
    const stringPatterns: Array<[RegExp, string]> = [
      [/#3a7bff/gi, normalizedHex],
      [/#3074fe/gi, normalizedHex],
      [/#2563eb/gi, normalizedHex],
    ];
    for (const [regex, replacement] of stringPatterns) {
      const matches = next.match(regex);
      if (matches) {
        replacements += matches.length;
        next = next.replace(regex, replacement);
      }
    }
    const rgbaRegex = /rgba\(\s*58\s*,\s*123\s*,\s*255\s*,\s*(0?\.\d+)\s*\)/gi;
    const rgbaMatches = next.match(rgbaRegex);
    if (rgbaMatches) {
      replacements += rgbaMatches.length;
      next = next.replace(rgbaRegex, (_match, alpha: string) =>
        hexToRgba(normalizedHex, Number(alpha))
      );
    }
    return { ...file, content: next };
  });
  return { files: updated, replacements };
}

export const MCP_TOOLS = [
  {
    name: 'list_components',
    description:
      'List all official ShitUI components with their names, titles, descriptions, npm dependencies, docs URLs, and shadcn CLI install commands.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Optional keyword or tag filter (e.g. "inputs", "ai", "motion", "buttons").',
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: 'List ShitUI Components',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'search_components',
    description:
      'Search ShitUI components by keyword across component names, titles, descriptions, and tags.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keyword (e.g. "otp", "invite", "faq", "button", "liquid").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          default: 10,
          description: 'Maximum number of results to return (1-25).',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    annotations: {
      title: 'Search ShitUI Components',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'get_component',
    description:
      'Retrieve full source code, npm dependencies, registry dependencies, and shadcn CLI command for a specific ShitUI component. Optionally adapts accent colors to a custom 6-digit hex.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Kebab-case component slug (e.g. "kinetic-otp-input", "invite-field").',
        },
        accentColor: {
          type: 'string',
          pattern: '^#[0-9a-fA-F]{6}$',
          description: 'Optional 6-digit brand hex color (e.g. "#7c3aed") to adapt focus rings, shimmers, and primary buttons.',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: {
      title: 'Get ShitUI Component Source',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'get_component_docs',
    description:
      'Retrieve the official MDX documentation, props table, and backend/frontend usage examples for a ShitUI component.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Kebab-case component slug (e.g. "kinetic-otp-input", "invite-field").',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
    annotations: {
      title: 'Get ShitUI Component Docs',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'recommend_stack',
    description:
      'Recommend the best combination of ShitUI components for a product goal or page (e.g., "SaaS onboarding", "AI chat app", "auth verification", "landing page").',
    inputSchema: {
      type: 'object',
      properties: {
        goal: {
          type: 'string',
          description: 'Describe what you are building (e.g. "user login with 2FA and team invites").',
        },
        maxItems: {
          type: 'integer',
          minimum: 1,
          maximum: 6,
          default: 4,
          description: 'Maximum number of recommended components (1-6).',
        },
      },
      required: ['goal'],
      additionalProperties: false,
    },
    annotations: {
      title: 'Recommend ShitUI Component Stack',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'check_project_setup',
    description:
      'Inspect a project package.json dependencies map and Tailwind version to report missing peer packages, setup commands, and cn() helper configuration before installing ShitUI components.',
    inputSchema: {
      type: 'object',
      properties: {
        dependencies: {
          type: 'object',
          additionalProperties: { type: 'string' },
          description: 'Combined dependencies and devDependencies map from package.json.',
        },
        tailwindVersion: {
          type: 'string',
          enum: ['3', '4', 'unknown'],
          default: 'unknown',
          description: 'Tailwind CSS major version if known.',
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: 'Check Project Setup for ShitUI',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: 'whats_new',
    description:
      'Return the latest ShitUI releases, new components, and improvements directly from the official changelog.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 10,
          default: 2,
          description: 'Number of recent releases to return (1-10).',
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: 'What is New in ShitUI',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
] as const;

export const MCP_PROMPTS = [
  {
    name: 'build_auth_otp_flow',
    description:
      'Scaffold a complete Next.js App Router 2FA / Email OTP verification flow using ShitUI KineticOtpInput and a backend verify API route.',
    arguments: [
      {
        name: 'accentColor',
        description: 'Optional 6-digit hex color (e.g. #3a7bff) for focus & shimmer accents.',
        required: false,
      },
    ],
  },
  {
    name: 'build_ai_chat_feedback',
    description:
      'Build an AI assistant response block with ShitUI AIMessageFeedback (copy morph, version pagination, thumbs feedback sheet, audio equalizer).',
    arguments: [],
  },
  {
    name: 'build_team_invite_flow',
    description:
      'Build a collaborative team invite bar with ShitUI InviteField (avatar stack, vapor dissolve, role picker, and async invite handler).',
    arguments: [],
  },
  {
    name: 'build_saas_onboarding',
    description:
      'Scaffold an interactive SaaS onboarding & FAQ experience combining ShitUI ChatOnboarding and SplitFaq.',
    arguments: [],
  },
] as const;

const GOAL_CURATED_BOOSTS: Array<{ keywords: string[]; slugs: string[]; tip: string }> = [
  {
    keywords: ['auth', 'otp', '2fa', 'pin', 'login', 'verify', 'verification', 'code', 'security'],
    slugs: ['kinetic-otp-input', 'interactive-contact-button'],
    tip: 'Use KineticOtpInput with an async onVerify handler and autoResetDelay={0} before redirecting.',
  },
  {
    keywords: ['ai', 'chat', 'llm', 'assistant', 'message', 'feedback', 'bot', 'agent'],
    slugs: ['ai-message-feedback', 'chat-onboarding', 'loading-spinner'],
    tip: 'Pair AIMessageFeedback below streamed AI responses and ChatOnboarding for initial user setup.',
  },
  {
    keywords: ['team', 'invite', 'collaboration', 'workspace', 'members', 'avatar', 'saas'],
    slugs: ['invite-field', 'chat-onboarding', 'split-faq'],
    tip: 'Use InviteField in workspace headers with an async onInvite API handler.',
  },
  {
    keywords: ['nav', 'navigation', 'header', 'menu', 'tabs', 'dock', 'bar'],
    slugs: ['dynamic-island-nav', 'floating-navigation', 'animated-tab', 'toast-tabs'],
    tip: 'DynamicIslandNav works great for top headers; AnimatedTab handles inline view switching.',
  },
  {
    keywords: ['landing', 'hero', 'marketing', 'faq', 'pricing', '3d', 'button', 'text'],
    slugs: ['split-faq', 'book-3d', 'vapor-smoke-text', 'liquid-button', 'premium-button'],
    tip: 'Combine VaporSmokeText or Book3D in the hero with SplitFaq for high-converting landing pages.',
  },
];

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

function ok(id: string | number | null, result: unknown): JsonRpcResponse {
  return { jsonrpc: '2.0', id, result };
}

function err(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown
): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    id,
    error: data !== undefined ? { code, message, data } : { code, message },
  };
}

function toolTextResult(text: string, isError = false) {
  return {
    content: [{ type: 'text', text }],
    ...(isError ? { isError: true } : {}),
  };
}

export function getAllMcpPrompts() {
  const manifest = loadRegistryManifest();
  const dynamicComponentPrompts = (manifest.items || []).map((item) => ({
    name: `use_${item.name}`,
    description: `Install and integrate ShitUI ${item.title || item.name} into your project.`,
    arguments: [
      {
        name: 'accentColor',
        description: 'Optional 6-digit hex color (e.g. #3a7bff) to adapt accent colors.',
        required: false,
      },
    ],
  }));

  return [...MCP_PROMPTS, ...dynamicComponentPrompts];
}

export async function handleMcpRequest(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
  const id = req.id ?? null;

  // Notifications have no id and expect no JSON-RPC response payload
  if (req.method === 'notifications/initialized' || req.method === 'notifications/cancelled') {
    return null;
  }

  if (req.method === 'ping') {
    return ok(id, {});
  }

  if (req.method === 'initialize') {
    return ok(id, {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
        prompts: { listChanged: false },
      },
      serverInfo: MCP_SERVER_INFO,
      instructions:
        'Use recommend_stack, list_components, or search_components to find ShitUI components, check_project_setup to verify dependencies, and get_component / get_component_docs before installing via `npx shadcn@latest add @shitui/<name>`.',
    });
  }

  if (req.method === 'tools/list') {
    return ok(id, { tools: MCP_TOOLS });
  }

  if (req.method === 'tools/call') {
    const params = req.params || {};
    const toolName = typeof params.name === 'string' ? params.name : '';
    const rawArgs = (params.arguments && typeof params.arguments === 'object'
      ? params.arguments
      : {}) as Record<string, unknown>;

    if (toolName === 'list_components') {
      const parsed = ListComponentsArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid parameters for list_components');
      }
      const manifest = loadRegistryManifest();
      const filter = parsed.data.category?.toLowerCase();

      const items = (manifest.items || [])
        .map((item) => {
          const details = COMPONENT_DETAILS_REGISTRY[item.name];
          return {
            name: item.name,
            title: item.title || details?.title || item.name,
            description: item.description || details?.description || '',
            tags: details?.tags || [],
            dependencies: item.dependencies || [],
            docsUrl: `${BASE_DOCS_URL}/${item.name}`,
            cliCommand: `npx shadcn@latest add @shitui/${item.name}`,
          };
        })
        .filter((item) => {
          if (!filter) return true;
          return (
            item.name.toLowerCase().includes(filter) ||
            item.title.toLowerCase().includes(filter) ||
            item.description.toLowerCase().includes(filter) ||
            item.tags.some((t) => t.toLowerCase().includes(filter))
          );
        });

      return ok(id, toolTextResult(JSON.stringify({ count: items.length, components: items }, null, 2)));
    }

    if (toolName === 'search_components') {
      const parsed = SearchComponentsArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid parameters for search_components');
      }
      const q = parsed.data.query.toLowerCase();
      const manifest = loadRegistryManifest();

      const matches = (manifest.items || [])
        .map((item) => {
          const details = COMPONENT_DETAILS_REGISTRY[item.name];
          return {
            name: item.name,
            title: item.title || details?.title || item.name,
            description: item.description || details?.description || '',
            tags: details?.tags || [],
            docsUrl: `${BASE_DOCS_URL}/${item.name}`,
            cliCommand: `npx shadcn@latest add @shitui/${item.name}`,
          };
        })
        .filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.tags.some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, parsed.data.limit);

      return ok(id, toolTextResult(JSON.stringify({ query: parsed.data.query, matches }, null, 2)));
    }

    if (toolName === 'get_component') {
      const parsed = GetComponentArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(
          id,
          -32602,
          'Invalid parameters: name must be kebab-case and accentColor must be a 6-digit hex (e.g. #3a7bff)'
        );
      }
      const component = readRegistryComponent(parsed.data.name);
      if (!component) {
        return ok(
          id,
          toolTextResult(`Component "${parsed.data.name}" was not found in the ShitUI registry.`, true)
        );
      }

      let files = component.files || [];
      let themeApplied: { accentColor: string; replacements: number } | undefined;
      if (parsed.data.accentColor) {
        const adapted = applyBrandAccentColor(files, parsed.data.accentColor);
        files = adapted.files;
        themeApplied = {
          accentColor: parsed.data.accentColor.toLowerCase(),
          replacements: adapted.replacements,
        };
      }

      return ok(
        id,
        toolTextResult(
          JSON.stringify(
            {
              name: component.name,
              title: component.title,
              description: component.description,
              docsUrl: `${BASE_DOCS_URL}/${component.name}`,
              cliCommand: `npx shadcn@latest add @shitui/${component.name}`,
              dependencies: component.dependencies || [],
              registryDependencies: component.registryDependencies || [],
              ...(themeApplied ? { themeApplied } : {}),
              files,
            },
            null,
            2
          )
        )
      );
    }

    if (toolName === 'get_component_docs') {
      const parsed = GetComponentDocsArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid component name (must be lowercase kebab-case)');
      }
      const docs = readComponentDocs(parsed.data.name);
      if (!docs) {
        return ok(
          id,
          toolTextResult(`Documentation for "${parsed.data.name}" was not found.`, true)
        );
      }
      return ok(id, toolTextResult(docs));
    }

    if (toolName === 'recommend_stack') {
      const parsed = RecommendStackArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid parameters for recommend_stack');
      }
      const goalLower = parsed.data.goal.toLowerCase();
      const tokens = goalLower.split(/\s+/).filter((w) => w.length > 1);
      const manifest = loadRegistryManifest();

      const matchedTips: string[] = [];
      const boostMap = new Map<string, number>();

      for (const rule of GOAL_CURATED_BOOSTS) {
        if (rule.keywords.some((kw) => goalLower.includes(kw))) {
          matchedTips.push(rule.tip);
          rule.slugs.forEach((slug, idx) => {
            boostMap.set(slug, (boostMap.get(slug) || 0) + (5 - idx));
          });
        }
      }

      const scored = (manifest.items || [])
        .map((item) => {
          const details = COMPONENT_DETAILS_REGISTRY[item.name];
          const title = item.title || details?.title || item.name;
          const description = item.description || details?.description || '';
          const tags = details?.tags || [];
          const haystack = `${item.name} ${title} ${description} ${tags.join(' ')}`.toLowerCase();

          let score = boostMap.get(item.name) || 0;
          for (const token of tokens) {
            if (haystack.includes(token)) score += 2;
          }

          return {
            score,
            name: item.name,
            title,
            description,
            docsUrl: `${BASE_DOCS_URL}/${item.name}`,
            cliCommand: `npx shadcn@latest add @shitui/${item.name}`,
          };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, parsed.data.maxItems)
        .map(({ score: _score, ...rest }) => rest);

      return ok(
        id,
        toolTextResult(
          JSON.stringify(
            {
              goal: parsed.data.goal,
              recommended: scored,
              integrationNotes: matchedTips,
            },
            null,
            2
          )
        )
      );
    }

    if (toolName === 'check_project_setup') {
      const parsed = CheckProjectSetupArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid parameters for check_project_setup');
      }
      const deps = parsed.data.dependencies;
      const missingCore: string[] = [];
      const notes: string[] = [];

      if (!deps.motion && !deps['framer-motion']) {
        missingCore.push('motion');
      }
      if (!deps['@tabler/icons-react']) {
        missingCore.push('@tabler/icons-react');
      }
      if (!deps.clsx) {
        missingCore.push('clsx');
      }
      if (!deps['tailwind-merge']) {
        missingCore.push('tailwind-merge');
      }

      if (parsed.data.tailwindVersion === '3') {
        notes.push(
          'Tailwind v3 detected: components are v4-ready and also work in v3. Ensure `darkMode: "class"` is configured.'
        );
      } else if (parsed.data.tailwindVersion === '4') {
        notes.push('Tailwind v4 detected: fully compatible out-of-the-box.');
      }

      if (deps.react && deps.react.includes('18')) {
        notes.push('React 18 detected: supported. Ensure `motion` v12+ is installed.');
      }

      return ok(
        id,
        toolTextResult(
          JSON.stringify(
            {
              ready: missingCore.length === 0,
              missingCoreDependencies: missingCore,
              installCommand:
                missingCore.length > 0 ? `npm install ${missingCore.join(' ')}` : null,
              notes,
              cnHelperSnippet: `import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}`,
            },
            null,
            2
          )
        )
      );
    }

    if (toolName === 'whats_new') {
      const parsed = WhatsNewArgsSchema.safeParse(rawArgs);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid parameters for whats_new');
      }
      const changelog = loadChangelog();
      const versions = (changelog.versions || []).slice(0, parsed.data.limit);
      return ok(
        id,
        toolTextResult(
          JSON.stringify(
            {
              changelogUrl: 'https://shitui.in/changelog',
              releases: versions,
            },
            null,
            2
          )
        )
      );
    }

    return err(id, -32601, `Unknown tool: ${toolName}`);
  }

  if (req.method === 'prompts/list') {
    return ok(id, { prompts: getAllMcpPrompts() });
  }

  if (req.method === 'prompts/get') {
    const parsed = PromptGetArgsSchema.safeParse(req.params || {});
    if (!parsed.success) {
      return err(id, -32602, 'Invalid prompt parameters');
    }
    const { name, arguments: promptArgs } = parsed.data;

    if (name.startsWith('use_')) {
      const rawSlug = name.slice('use_'.length);
      const slugParsed = SafeSlugSchema.safeParse(rawSlug);
      if (!slugParsed.success) {
        return err(id, -32602, `Invalid component prompt: ${name}`);
      }
      const component = readRegistryComponent(slugParsed.data);
      if (!component) {
        return err(id, -32602, `Unknown component prompt: ${name}`);
      }
      const accent =
        promptArgs.accentColor && SafeHexColorSchema.safeParse(promptArgs.accentColor).success
          ? promptArgs.accentColor
          : '';
      const accentInstruction = accent ? ` with accentColor="${accent}"` : '';

      return ok(id, {
        description: `Install and integrate ShitUI ${component.title || component.name}.`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Integrate ShitUI's ${component.title || component.name} (\`${component.name}\`) into this project.\n1. Run \`check_project_setup\` on package.json if dependencies are not yet verified.\n2. Call \`get_component\` (name="${component.name}"${accentInstruction}) and \`get_component_docs\` (name="${component.name}").\n3. Install via \`npx shadcn@latest add @shitui/${component.name}\` and wire it up cleanly with TypeScript and light/dark mode support.`,
            },
          },
        ],
      });
    }

    if (name === 'build_auth_otp_flow') {
      const accent = promptArgs.accentColor && SafeHexColorSchema.safeParse(promptArgs.accentColor).success
        ? promptArgs.accentColor
        : '#3a7bff';
      return ok(id, {
        description: 'Complete Next.js App Router OTP verification flow with ShitUI KineticOtpInput.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Build a complete Next.js App Router OTP verification page using ShitUI's KineticOtpInput.\n1. Call get_component with name="kinetic-otp-input" and accentColor="${accent}".\n2. Install via \`npx shadcn@latest add @shitui/kinetic-otp-input\`.\n3. Create an App Router client page with an async \`onVerify\` handler calling \`POST /api/auth/verify-otp\`, \`autoResetDelay={0}\`, and \`onSuccess\` redirect.\n4. Create the corresponding \`app/api/auth/verify-otp/route.ts\` with Zod validation and proper 400/200 JSON responses.`,
            },
          },
        ],
      });
    }

    if (name === 'build_ai_chat_feedback') {
      return ok(id, {
        description: 'AI assistant message bar with ShitUI AIMessageFeedback.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Build an AI assistant message component using ShitUI's AIMessageFeedback.\n1. Call get_component and get_component_docs with name="ai-message-feedback".\n2. Install via \`npx shadcn@latest add @shitui/ai-message-feedback\`.\n3. Wire \`onRegenerate\`, \`onVersionChange\`, and \`onFeedback\` to persist thumbs up/down reasons and user comments.`,
            },
          },
        ],
      });
    }

    if (name === 'build_team_invite_flow') {
      return ok(id, {
        description: 'Team workspace invite bar using ShitUI InviteField.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Build a team invite bar using ShitUI's InviteField.\n1. Call get_component and get_component_docs with name="invite-field".\n2. Install via \`npx shadcn@latest add @shitui/invite-field\`.\n3. Connect \`members\`, \`roles\`, and an async \`onInvite(email, role)\` handler to your backend invite endpoint.`,
            },
          },
        ],
      });
    }

    if (name === 'build_saas_onboarding') {
      return ok(id, {
        description: 'SaaS onboarding and FAQ experience using ChatOnboarding and SplitFaq.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Build a SaaS onboarding page combining ShitUI ChatOnboarding and SplitFaq.\n1. Call get_component for "chat-onboarding" and "split-faq".\n2. Install both via shadcn CLI.\n3. Compose them cleanly with light/dark mode support and WCAG 2.2 AA accessibility.`,
            },
          },
        ],
      });
    }

    return err(id, -32602, `Unknown prompt: ${name}`);
  }

  if (req.method === 'resources/list') {
    const manifest = loadRegistryManifest();
    const resources = [
      {
        uri: 'shitui://registry',
        name: 'ShitUI Component Registry',
        description: 'Complete index of all official ShitUI components.',
        mimeType: 'application/json',
      },
      {
        uri: 'shitui://changelog',
        name: 'ShitUI Changelog',
        description: 'Latest releases and updates shipped to ShitUI.',
        mimeType: 'application/json',
      },
      ...(manifest.items || []).map((item) => ({
        uri: `shitui://component/${item.name}`,
        name: item.title || item.name,
        description: item.description || '',
        mimeType: 'application/json',
      })),
    ];
    return ok(id, { resources });
  }

  if (req.method === 'resources/read') {
    const uri = typeof req.params?.uri === 'string' ? req.params.uri : '';
    if (uri === 'shitui://registry') {
      const manifest = loadRegistryManifest();
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(manifest, null, 2),
          },
        ],
      });
    }

    if (uri === 'shitui://changelog') {
      const changelog = loadChangelog();
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(changelog, null, 2),
          },
        ],
      });
    }

    if (uri.startsWith('shitui://component/')) {
      const rawSlug = uri.slice('shitui://component/'.length);
      const parsed = SafeSlugSchema.safeParse(rawSlug);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid component URI');
      }
      const component = readRegistryComponent(parsed.data);
      if (!component) {
        return err(id, -32602, `Component not found: ${parsed.data}`);
      }
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(component, null, 2),
          },
        ],
      });
    }

    return err(id, -32602, 'Unknown resource URI');
  }

  return err(id, -32601, `Method not found: ${req.method}`);
}
