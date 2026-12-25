// scripts/create-component.ts
import { componentSection } from './component-section';
import { pascalToKebab } from '../lib/component-paths';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query: string): Promise<string> =>
  new Promise((resolve) => rl.question(query, resolve));

async function main() {
  console.log('🎨 Add a new ShitUI Component');

  const name = await question('Component Name (e.g., neon-button): ');
  if (!name) {
    console.log('❌ Component name is required.');
    process.exit(1);
  }

  const category = await question('Category (Components, AI Elements, Blocks, Text, 3D, Backgrounds): ');
  if (!category) {
    console.log('❌ Category is required.');
    process.exit(1);
  }

  const title = name
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const componentPascalName = name
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => {
      if (w.toLowerCase() === '3d') return '3D';
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join('');

  const section = componentSection(category);
  const compDir = path.join(process.cwd(), 'components/ui', section.folder);
  const compFile = path.join(compDir, `${componentPascalName}.tsx`);
  const slug = pascalToKebab(componentPascalName);

  // Target docs directory - all components live in content/docs/components
  const docsDir = path.join(process.cwd(), 'content/docs/components');
  const docsFile = path.join(docsDir, `${slug}.mdx`);

  if (!fs.existsSync(compDir)) fs.mkdirSync(compDir, { recursive: true });
  if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

  // 1. Component Main File Template
  const compTemplate = `'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface ${componentPascalName}Props extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  children?: React.ReactNode;
}

export function ${componentPascalName}({ className, children, ...props }: ${componentPascalName}Props) {
  return (
    <div className={cn('relative', className)} {...props}>
      {children || '${title}'}
    </div>
  );
}

export default ${componentPascalName};
`;

  const docsTemplate = `---
title: ${title}
category: ${section.title}
description: A new component for ShitUI
---

import { Preview } from '@/app/mdx/preview';
import { ${componentPascalName} } from '@/components/ui/${section.folder}/${componentPascalName}';
import { PropsTable } from '@/app/mdx/PropsTable';
import { UsageGuide } from '@/app/mdx/UsageGuide';
import { FeaturesList } from '@/app/mdx/FeaturesList';

<Preview component="${slug}" cliCommand="npx shadcn@latest add @shitui/${slug}">
  <${componentPascalName} />
</Preview>

<UsageGuide steps={[
  {
    title: "Import the component",
    code: \`'use client';
import { ${componentPascalName} } from '@/components/ui/${slug}';\`
  },
  {
    title: "Render component",
    code: \`export default function Example() {
  return (
    <${componentPascalName}>
      ${title}
    </${componentPascalName}>
  );
}\`
  }
]} />

<FeaturesList
  features={[
    {
      title: 'Fluid Animation',
      description: 'Smooth spring physics and modern interactions.',
    },
    {
      title: 'Customizable',
      description: 'Easily configured with custom classes and props.',
    },
  ]}
/>

<PropsTable
  props={[
    {
      name: 'className',
      type: 'string',
      description: 'Additional CSS classes to customize styling.',
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      description: 'Content to render inside the component.',
    },
  ]}
/>
`;

  // Write Component File
  if (fs.existsSync(compFile)) {
    console.log(`⚠️ Component already exists at ${compFile}`);
  } else {
    fs.writeFileSync(compFile, compTemplate);
    console.log(`✅ Created ${compFile}`);
  }

  // Write Docs File
  if (fs.existsSync(docsFile)) {
    console.log(`⚠️ Docs already exist at ${docsFile}`);
  } else {
    fs.writeFileSync(docsFile, docsTemplate);
    console.log(`✅ Created ${docsFile}`);
  }

  console.log('\\n🚀 Run \`npm run build:all\` to generate registry and sidebar!');
  rl.close();
}

main().catch(console.error);
