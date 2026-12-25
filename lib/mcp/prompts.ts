import type { JsonRpcRequest } from './core';
import { ok, err } from './rpc';
import { localCatalog, type Catalog } from './catalog';
import { PromptGetArgsSchema, SafeSlugSchema, SafeHexColorSchema } from './schemas';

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

export async function getAllMcpPrompts(catalog = localCatalog) {
  const manifest = await catalog.index();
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

export async function getPrompt(req: JsonRpcRequest, catalog: Catalog) {
  const id = req.id ?? null;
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
    const component = await catalog.find(slugParsed.data);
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
            text: `Integrate ShitUI's ${component.title || component.name} (\`${component.name}\`) into this project.\n1. Run \`check_project_setup\` with the component name and relevant public package versions only.\n2. Call \`get_component\` (name="${component.name}"${accentInstruction}) and \`get_component_docs\` (name="${component.name}").\n3. Install via \`npx shadcn@latest add @shitui/${component.name}\` with user authorization, review any requested color diff after installation, and integrate it with TypeScript and light/dark mode support.`,
          },
        },
      ],
    });
  }

  if (name === 'build_auth_otp_flow') {
    const accent =
      promptArgs.accentColor && SafeHexColorSchema.safeParse(promptArgs.accentColor).success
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
