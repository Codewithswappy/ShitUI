import { z } from 'zod';

function normalizeComponentSlug(val: unknown): unknown {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim().replace(/^@shitui\//i, '');
  if (!trimmed || /[/\\%\0]|\.\./.test(trimmed)) return trimmed;
  return trimmed
    .replace(/\.(json|mdx)$/i, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

// Strict allowlist slug format after safe case/kebab normalization
export const SafeSlugSchema = z.preprocess(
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

export const SafeHexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color (expected 6-digit hex like #3a7bff)');

export const ListComponentsArgsSchema = z.object({
  category: z.preprocess(emptyToUndefined, z.string().trim().max(40).optional()),
});

export const SearchComponentsArgsSchema = z.object({
  query: z.string().trim().min(1, 'Query is required').max(100, 'Query is too long'),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(25).optional().default(10)
  ),
});

export const GetComponentArgsSchema = z.object({
  name: SafeSlugSchema,
  accentColor: z.preprocess(emptyToUndefined, SafeHexColorSchema.optional()),
});

export const GetComponentDocsArgsSchema = z.object({
  name: SafeSlugSchema,
});

export const RecommendStackArgsSchema = z.object({
  goal: z.string().trim().min(2, 'Goal is required').max(200, 'Goal is too long'),
  maxItems: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(6).optional().default(4)
  ),
});

export const CheckProjectSetupArgsSchema = z.object({
  name: SafeSlugSchema.optional(),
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

export const WhatsNewArgsSchema = z.object({
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(10).optional().default(2)
  ),
});

export const PromptGetArgsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  arguments: z.record(z.string().max(40), z.string().max(120)).optional().default({}),
});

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
          description:
            'Sidebar category (AI Elements, Components, Blocks, Text, 3D, Backgrounds), keyword or tag (e.g. "inputs", "ai", "motion", "buttons").',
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
          description:
            'Optional 6-digit brand hex color (e.g. "#7c3aed") to adapt focus rings, shimmers, and primary buttons.',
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
      'Retrieve the clean Markdown documentation, props table, and backend/frontend usage examples for a ShitUI component.',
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
          description:
            'Describe what you are building (e.g. "user login with 2FA and team invites").',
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
      'Check selected component dependencies, including nested ShitUI components. Send only relevant public package versions. Never send secrets, private package URLs or files.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Optional ShitUI name for component-specific requirements.',
        },
        dependencies: {
          type: 'object',
          additionalProperties: { type: 'string' },
          description:
            'Only relevant public dependency names and versions, including react and react-dom.',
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

export const JsonRpcRequestSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1).max(100),
  params: z.record(z.string(), z.unknown()).optional(),
});
