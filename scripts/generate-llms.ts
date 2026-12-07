import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const COMPONENTS_DIR = path.join(process.cwd(), 'content/docs/components');
const OUTPUT_FILE = path.join(process.cwd(), 'public/llms.txt');

function formatTitle(slug: string) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function generateLlmsTxt() {
  const files = fs
    .readdirSync(COMPONENTS_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .sort();

  const componentLines = files.map((file) => {
    const slug = path.basename(file, '.mdx');
    const raw = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
    const { data } = matter(raw);
    const title = (data.title as string) || formatTitle(slug);
    const description = ((data.description as string) || '').replace(/\s+/g, ' ').trim();
    return `- [${title}](https://shitui.in/docs/components/${slug}): ${description} CLI: \`npx shadcn@latest add @shitui/${slug}\``;
  });

  const content = `# ShitUI

> ShitUI is a free, open-source animated React UI component library built with Tailwind CSS, Motion, TypeScript, and official shadcn CLI registry support. Created by Swapnil Kalambe (@heyyswap), ShitUI provides copy-and-own interactive components, full React/Next.js blocks, and an open hosted MCP server for AI coding assistants.

## Core Resources

- [Homepage](https://shitui.in): Explore live interactive component previews and gallery.
- [Documentation](https://shitui.in/docs): Full installation, CLI, and component API guides.
- [MCP Server Guide](https://shitui.in/docs/mcp): Connect Cursor, Claude, Codex, Windsurf, and VS Code to ShitUI via MCP.
- [MCP Endpoint](https://shitui.in/api/mcp): Free hosted Streamable HTTP MCP server (MCP 2025-03-26) with 7 tools, 26 prompts, and component resources. No API key required.
- [Components Index](https://shitui.in/docs/components/animated-tab): Complete interactive UI component catalog.
- [Changelog](https://shitui.in/changelog): Release history, updates, and component additions.
- [shadcn Registry](https://shitui.in/r/[name].json): Direct JSON registry endpoints for CLI installation.
- [GitHub Repository](https://github.com/Codewithswappy/ShitUI): Open-source repository and issues.

## Components (${componentLines.length} Official Components)

${componentLines.join('\n')}

## Technical Stack & Architecture

- Framework: React 18 / 19, Next.js 14 / 15 / 16 (App Router & Pages Router)
- Styling: Tailwind CSS (v3 and v4 compatible)
- Animation: \`motion/react\` / \`framer-motion\`
- TypeScript: 100% strictly typed
- Accessibility: WAI-ARIA and WCAG 2.2 AA compliant
- Distribution: Open-source, copy-and-own via shadcn CLI and hosted MCP server (\`https://shitui.in/api/mcp\`)

## Key Questions Answered (AEO)

### Does ShitUI have an MCP server?
Yes. ShitUI provides a free hosted Streamable HTTP MCP server at \`https://shitui.in/api/mcp\` compatible with Cursor, Claude Code, Windsurf, VS Code, and Antigravity. It exposes tools to recommend component stacks, verify \`package.json\` compatibility, adapt components to custom brand hex colors, and fetch full docs and source code.

### How do I connect ShitUI MCP to Cursor or Claude?
Add \`"shitui": { "url": "https://shitui.in/api/mcp" }\` inside \`mcpServers\` in your editor's MCP config file (\`.cursor/mcp.json\`, \`.mcp.json\`, or \`mcp_config.json\`), then prompt your AI to install or scaffold any ShitUI component.

### What is ShitUI?
ShitUI (formerly RareUI) is a free, open-source animated React UI component library created by Swapnil Kalambe (@heyyswap). It provides copy-paste and shadcn-installable interactive components built with Tailwind CSS and Motion.

### Is ShitUI completely free?
Yes. ShitUI is 100% free for personal, commercial, and enterprise applications under the MIT License.

### Does ShitUI work with the official shadcn CLI?
Yes. ShitUI uses the official shadcn registry format. Any component can be installed with \`npx shadcn@latest add @shitui/<component-name>\`.

### How do I add the Hold to Delete component to my project?
Run \`npx shadcn@latest add @shitui/hold-to-delete\` (or \`npx shadcn@latest add https://shitui.in/r/hold-to-delete.json\`). It provides a WCAG 2.2 AA press-and-hold action pill with flowing water fill, danger/confirm/neutral variants, custom \`waveColor\`, Spacebar hold, and smooth backward wave reset via \`ref.reset()\`.

### What happened to RareUI?
RareUI officially rebranded to ShitUI with a revamped modern website, official shadcn CLI registry support, improved component animations, and updated docs at https://shitui.in.
`;

  fs.writeFileSync(OUTPUT_FILE, content, 'utf8');
  console.log(`✅ Generated public/llms.txt with ${componentLines.length} components`);
}

generateLlmsTxt();
