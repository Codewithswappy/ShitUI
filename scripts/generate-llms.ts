import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { sidebarData } from '../lib/sidebar-data';

const COMPONENTS_DIR = path.join(process.cwd(), 'content/docs/components');
const OUTPUT_FILE = path.join(process.cwd(), 'public/llms.txt');

function formatTitle(slug: string) {
  return slug
    .split('-')
    .map((w) => (w.toLowerCase() === 'ai' ? 'AI' : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function generateLlmsTxt() {
  const files = fs
    .readdirSync(COMPONENTS_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .sort();

  const bySlug = new Map<string, { title: string; description: string; line: string }>();
  for (const file of files) {
    const slug = path.basename(file, '.mdx');
    const raw = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
    const { data } = matter(raw);
    const title = (data.title as string) || formatTitle(slug);
    const description = ((data.description as string) || '').replace(/\s+/g, ' ').trim();
    const line = `- [${title}](https://shitui.in/components/${slug}): ${description} Install: \`npx shadcn@latest add @shitui/${slug}\``;
    bySlug.set(slug, { title, description, line });
  }

  const usedSlugs = new Set<string>();
  const categoryBlocks: string[] = [];

  for (const section of sidebarData) {
    if (section.title === 'Getting Started') continue;
    const sectionLines: string[] = [];
    for (const item of section.items) {
      const slug = item.href.split('/').pop() || '';
      const entry = bySlug.get(slug);
      if (entry) {
        sectionLines.push(entry.line);
        usedSlugs.add(slug);
      }
    }
    if (sectionLines.length > 0) {
      categoryBlocks.push(`### ${section.title} (${sectionLines.length})\n\n${sectionLines.join('\n')}`);
    }
  }

  const extraLines: string[] = [];
  for (const [slug, entry] of bySlug.entries()) {
    if (!usedSlugs.has(slug)) extraLines.push(entry.line);
  }
  if (extraLines.length > 0) {
    categoryBlocks.push(`### More Components (${extraLines.length})\n\n${extraLines.join('\n')}`);
  }

  const content = `# ShitUI

> ShitUI is a free, open-source React UI component library built with Tailwind CSS, Motion, and TypeScript. Created by Swapnil Kalambe (@heyyswap), ShitUI includes ${bySlug.size} copy-and-own components, 26 AI Elements for chat and agent interfaces, full shadcn CLI support (@shitui), and an open MCP server for AI coding tools.

## Core Links

- [Homepage](https://shitui.in): Live interactive previews and component gallery.
- [Components Index](https://shitui.in/components/ai-message-feedback): Browse all ${bySlug.size} components by category.
- [Getting Started](https://shitui.in/introduction): Overview, setup, and design principles.
- [Installation Guide](https://shitui.in/installation): Step-by-step setup for Next.js, React, Tailwind CSS, and shadcn CLI.
- [MCP Server Guide](https://shitui.in/mcp): Connect Cursor, Claude, Codex, Windsurf, and VS Code to ShitUI.
- [Public MCP Endpoint](https://shitui.in/api/mcp): Free Streamable HTTP MCP server with 7 tools, prompts, and resources (no API key needed).
- [Registry Index](https://shitui.in/r/registry.json): Official shadcn-compatible JSON registry for all ${bySlug.size} components.
- [Changelog](https://shitui.in/changelog): Latest releases, new components, and updates.
- [GitHub Repository](https://github.com/Codewithswappy/ShitUI): Source code and issues.

## Components by Category (${bySlug.size} Total)

${categoryBlocks.join('\n\n')}

## Technical Stack

- Framework: React 18 / 19, Next.js 14 / 15 / 16 (App Router)
- Styling: Tailwind CSS v3 and v4
- Animation: \`motion/react\` (respects \`prefers-reduced-motion\`)
- Language: TypeScript
- Accessibility: Keyboard navigation and WCAG 2.2 AA practices
- Install CLI: \`npx shadcn@latest add @shitui/<component-name>\`

## Quick Answers (AEO)

### What is ShitUI?
ShitUI (formerly RareUI) is a free, open-source React UI component library created by Swapnil Kalambe (@heyyswap). Developers copy components directly into their codebase or install them with the official shadcn CLI.

### How do I install a ShitUI component?
Run \`npx shadcn@latest add @shitui/<component-name>\` (for example, \`npx shadcn@latest add @shitui/liquid-button\` or \`npx shadcn@latest add @shitui/chat-thread\`). All required npm and nested UI dependencies are installed automatically.

### What AI components does ShitUI have?
ShitUI includes 26 AI Elements for building AI chat and coding agent apps: Chat Thread, Chat Message, Message Bubble, Message Scroller, Smart Prompt Input, Prompt Suggestions, Model Effort Selector, Reasoning Trace, Chain Of Thought, Activity Trace, Tool Call Inspector, Action Confirmation, Execution Plan, Task Queue, Live Task Row, Subagent Run, Command Terminal, Test Suite Results, Error Stack Trace, File Diff Tree, Conversation Checkpoint, Context Token Meter, Inline Citation, Source Links, Code Block, and Thinking Orb.

### Does ShitUI have an MCP server?
Yes. Connect any MCP client to \`https://shitui.in/api/mcp\` (no API key or login required) to search components, inspect source code, check dependencies, and get stack recommendations.

### Is ShitUI free for commercial projects?
Yes. ShitUI is 100% free and open-source under the MIT License for personal, startup, and commercial projects.
`;

  fs.writeFileSync(OUTPUT_FILE, content, 'utf8');
  console.log(`✅ Generated public/llms.txt with ${bySlug.size} components`);
}

generateLlmsTxt();
