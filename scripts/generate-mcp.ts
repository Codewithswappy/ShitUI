import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { sidebarData } from '../lib/sidebar-data';
import { COMPONENT_DETAILS_REGISTRY } from '../app/docs/component-credits-data';
import { installCommand, type CatalogItem, type Component } from '../lib/mcp/catalog';

// Extract literal examples and props at build time. Never evaluate MDX or serve the site's imports.
function rows(mdx: string, attribute: string) {
  const match = new RegExp('\\b' + attribute + '\\s*=\\s*\\{\\s*\\[').exec(mdx);
  if (!match) return [];
  const source = ts.createSourceFile(
    'docs.ts',
    mdx.slice(match.index + match[0].length - 1),
    ts.ScriptTarget.Latest,
    true
  );
  const first = source.statements[0];
  if (
    !first ||
    !ts.isExpressionStatement(first) ||
    !ts.isArrayLiteralExpression(first.expression)
  ) {
    throw Error('Invalid documentation array for ' + attribute);
  }
  return first.expression.elements.filter(ts.isObjectLiteralExpression).map((element) => {
    const row: Record<string, string> = {};
    for (const p of element.properties) {
      if (ts.isPropertyAssignment(p) && ts.isStringLiteralLike(p.initializer)) {
        row[p.name.getText()] = p.initializer.text;
      }
    }
    return row;
  });
}

const read = (file: string) => fs.readFileSync(file, 'utf8');
const folder = 'public/mcp';
const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const registry = JSON.parse(read('public/r/registry.json'));
const links = sidebarData
  .flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      category: group.title,
      slug: item.href.split('/').pop()!,
    }))
  )
  .filter((item) => item.href.startsWith('/components/'));
const catalog: CatalogItem[] = [];
const docs = new Map<string, string>();
const names = new Set<string>();

for (const summary of registry.items) {
  const name: string = summary.name;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || names.has(compact(name)))
    throw Error('Invalid or ambiguous component ' + name);
  names.add(compact(name));
  const lazy = name === 'liquid-wave-lazy';
  const link = links.find((item) => compact(item.slug) === compact(lazy ? 'liquid-wave' : name));
  if (!link) throw Error('No documentation link for ' + name);
  const mdx = read(path.join('content/docs/components', link.slug + '.mdx'));
  const component: Component = JSON.parse(read('public/r/' + name + '.json'));
  if (component.name !== name || !component.files[0]?.content)
    throw Error('Incomplete registry entry ' + name);
  const details = COMPONENT_DETAILS_REGISTRY[name];
  const item: CatalogItem = {
    ...summary,
    title: lazy ? 'Liquid Wave Lazy' : link.title,
    description: lazy
      ? 'Load Liquid Wave on the client using Next.js dynamic import.'
      : mdx.match(/^description:\s*(.+)$/m)?.[1].trim() ||
        details?.description ||
        summary.description,
    tags: details?.tags || [],
    category: lazy ? 'Helpers' : link.category,
    docsUrl: 'https://shitui.in' + link.href,
    cliCommand: installCommand(name),
    devDependencies: component.devDependencies || [],
  };
  catalog.push(item);
  const steps = rows(mdx, 'steps').filter((s) => s.code);
  const props = rows(mdx, 'props').filter((p) => p.name);
  if (!steps.length) throw Error('No usage examples for ' + name);
  const lines = [
    '# ' + item.title,
    item.description,
    item.docsUrl,
    '## Install',
    item.cliCommand,
    'Packages: ' + item.dependencies.join(', '),
    '## Usage',
  ];
  if (lazy)
    lines.push("Use Next.js and import LiquidWave from '@/components/ui/liquid-wave-lazy'.");
  for (const step of steps) {
    let code = step.code.trim();
    if (lazy)
      code = code.replaceAll('@/components/ui/liquid-wave', '@/components/ui/liquid-wave-lazy');
    lines.push(
      [step.title, step.description].filter(Boolean).join(' — '),
      '```tsx\n' + code + '\n```'
    );
  }
  if (props.length) {
    lines.push(
      '## Props',
      props
        .map(
          (p) =>
            '- `' + p.name + '`' + (p.type ? ' (' + p.type + ')' : '') + ' ' + (p.description || '')
        )
        .join('\n')
    );
  }
  lines.push(
    '## Integration',
    'Check the installed TypeScript exports and props. Supply application-specific callbacks and API routes. Keep accessible labels, keyboard navigation and visible focus. Respect reduced motion for animations.'
  );
  const markdown = lines.filter(Boolean).join('\n\n');
  if (/@\/app\/|@\/components\/ui\/[^'"\s]+\/|<Preview\b/.test(markdown))
    throw Error('Internal example in ' + name);
  docs.set(name, markdown);
}
if (!catalog.length || links.some((link) => !names.has(compact(link.slug))))
  throw Error('Sidebar and registry disagree');
for (const item of catalog) {
  for (const dep of item.registryDependencies || []) {
    if (!catalog.some((i) => '@shitui/' + i.name === dep))
      throw Error('Unresolved dependency ' + dep);
  }
}
fs.mkdirSync(folder, { recursive: true });
for (const [name, doc] of docs) fs.writeFileSync(path.join(folder, name + '.md'), doc);
fs.writeFileSync(
  path.join(folder, 'catalog.json'),
  JSON.stringify({ ...registry, items: catalog })
);
fs.writeFileSync(
  path.join(folder, 'changelog.json'),
  JSON.stringify(JSON.parse(read('data/changelog.json')))
);
