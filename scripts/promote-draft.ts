// scripts/promote-draft.ts
import { componentSection } from './component-section';
import { pascalToKebab } from '../lib/component-paths';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const draftId = args[0];

if (!draftId) {
  console.log('❌ Please provide the draft id or name to promote:');
  console.log('   Example: pnpm lab:promote split-faq');
  process.exit(1);
}

const pascalName = draftId
  .split(/[-_]/)
  .filter(Boolean)
  .map((w) => {
    if (w.toLowerCase() === '3d') return '3D';
    if (w.toLowerCase() === 'faq') return 'Faq';
    return w.charAt(0).toUpperCase() + w.slice(1);
  })
  .join('');

let title = draftId
  .split(/[-_]/)
  .filter(Boolean)
  .map((w) => {
    if (w.toLowerCase() === '3d') return '3D';
    if (w.toLowerCase() === 'faq') return 'FAQ';
    return w.charAt(0).toUpperCase() + w.slice(1);
  })
  .join(' ');

let description = `Interactive ${title} component built with Motion and Tailwind CSS.`;
let tags: string[] = ['React', 'Motion', 'Tailwind', 'Interactive'];
let category = 'Components';

// 1. Read metadata from app/(pages)/lab/registry.ts if available
const registryFile = path.join(process.cwd(), 'app/(pages)/lab/registry.ts');
if (fs.existsSync(registryFile)) {
  const regContent = fs.readFileSync(registryFile, 'utf-8');
  // Look for draft object matching id: 'draftId'
  const draftRegex = new RegExp(
    `{\\s*id:\\s*['"\`]${draftId}['"\`][^}]+}`,
    's'
  );
  const match = regContent.match(draftRegex);
  if (match) {
    const block = match[0];
    const nameMatch = block.match(/name:\s*['"\`]([^'"\`]+)['"\`]/);
    if (nameMatch) title = nameMatch[1];

    const descMatch = block.match(/description:\s*['"\`]([^'"\`]+)['"\`]/);
    if (descMatch) description = descMatch[1].replace(/\n\s*/g, ' ').trim();

    const catMatch = block.match(/category:\s*['"\`]([^'"\`]+)['"\`]/);
    if (catMatch) {
      category = componentSection(catMatch[1]).title;
    }

    const tagsMatch = block.match(/tags:\s*\[([^\]]+)\]/);
    if (tagsMatch) {
      tags = tagsMatch[1]
        .split(',')
        .map((t) => t.trim().replace(/['"\`]/g, ''))
        .filter(Boolean)
        .map((t) => t.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
    }
  }
}

const draftsDir = path.join(process.cwd(), 'app/(pages)/lab/drafts');
let sourceFile = path.join(draftsDir, `${pascalName}.tsx`);

if (!fs.existsSync(sourceFile)) {
  const files = fs.existsSync(draftsDir) ? fs.readdirSync(draftsDir) : [];
  const match = files.find(
    (f) =>
      f.toLowerCase() === `${pascalName.toLowerCase()}.tsx` ||
      f.toLowerCase() === `${draftId.toLowerCase()}.tsx` ||
      f.toLowerCase() === `${draftId.replace(/[-_]/g, '').toLowerCase()}.tsx`
  );
  if (match) {
    sourceFile = path.join(draftsDir, match);
  } else {
    console.log(`❌ Source draft not found: app/(pages)/lab/drafts/${pascalName}.tsx`);
    process.exit(1);
  }
}

// 2. Destination directories
const { folder } = componentSection(category);
const slug = pascalToKebab(pascalName);
const targetCompDir = path.join(process.cwd(), 'components/ui', folder);
const targetCompFile = path.join(targetCompDir, `${pascalName}.tsx`);
const docsDir = path.join(process.cwd(), 'content/docs/components');
const docsFile = path.join(docsDir, `${slug}.mdx`);

if (!fs.existsSync(targetCompDir)) {
  fs.mkdirSync(targetCompDir, { recursive: true });
}
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

// 3. Copy component source
fs.copyFileSync(sourceFile, targetCompFile);

// 4. Create docs template
const docsContent = `---
title: ${title}
category: ${category}
badge: New
description: ${description}
---

import { Preview } from '@/app/mdx/preview';
import { PropsTable } from '@/app/mdx/PropsTable';
import { UsageGuide } from '@/app/mdx/UsageGuide';
import { FeaturesList } from '@/app/mdx/FeaturesList';
import { ${pascalName} } from '@/components/ui/${folder}/${pascalName}';

<Preview component="${slug}" cliCommand="npx shadcn@latest add @shitui/${slug}">
  <div className="w-full flex items-center justify-center py-6 sm:py-10">
    <${pascalName} />
  </div>
</Preview>

<UsageGuide
  steps={[
    {
      title: 'Import the component',
      code: \`import { ${pascalName} } from '@/components/ui/${slug}';\`,
    },
    {
      title: 'Use in your application',
      description: 'Render ${title} with default options or custom props.',
      code: \`export default function Example() {
  return <${pascalName} />;
}\`,
    },
  ]}
/>

<FeaturesList
  features={[
    {
      title: 'Kinetic Motion & Micro-Interactions',
      description: 'Smooth spring animations and physics-based fluid state changes.',
    },
    {
      title: 'Fully Accessible',
      description: 'Screen reader friendly with semantic HTML and keyboard navigation.',
    },
    {
      title: 'Tailwind CSS Native',
      description: 'Zero external CSS bundles; styled purely with standard utility classes.',
    },
  ]}
/>

<PropsTable
  props={[
    {
      name: 'className',
      type: 'string',
      default: 'undefined',
      description: 'Additional Tailwind CSS classes applied to the root element.',
    },
  ]}
/>
`;

if (!fs.existsSync(docsFile)) {
  fs.writeFileSync(docsFile, docsContent, 'utf-8');
}

// 5. Register in app/docs/component-credits-data.ts
const creditsFile = path.join(process.cwd(), 'app/docs/component-credits-data.ts');
if (fs.existsSync(creditsFile)) {
  let creditsContent = fs.readFileSync(creditsFile, 'utf-8');
  if (!creditsContent.includes(`'${slug}':`)) {
    const formattedTags = JSON.stringify(tags);
    const newEntry = `  '${slug}': {
    title: '${title}',
    description:
      '${description.replace(/'/g, "\\'")}',
    tags: ${formattedTags},
    version: 'v1.0.0',
    lastUpdated: 'Nov 2026',
    related: [
      { title: 'Liquid Wave', href: '/components/liquid-wave' },
      { title: 'Animated Tab', href: '/components/animated-tab' },
    ],
    credit: DEFAULT_CREDIT,
  },
`;
    creditsContent = creditsContent.replace(
      'export const COMPONENT_DETAILS_REGISTRY: Record<string, ComponentDetails> = {',
      `export const COMPONENT_DETAILS_REGISTRY: Record<string, ComponentDetails> = {\n${newEntry}`
    );
    fs.writeFileSync(creditsFile, creditsContent, 'utf-8');
    console.log(`   🏷️  Registered in COMPONENT_DETAILS_REGISTRY (right panel metadata)`);
  }
}

console.log(`\n🎉 Successfully promoted "${draftId}" to official ShitUI library!`);
console.log(`   📁 Component: components/ui/${folder}/${pascalName}.tsx`);
console.log(`   📄 Docs: content/docs/components/${slug}.mdx`);
console.log(`\nRun "pnpm build:all" to regenerate sidebar and registry entries.`);
