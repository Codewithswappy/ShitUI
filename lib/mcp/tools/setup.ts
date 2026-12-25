import type { CatalogItem } from '../catalog';

export function checkSetup(
  items: CatalogItem[],
  target: CatalogItem | undefined,
  deps: Record<string, string>,
  tailwind: string
) {
  const required = new Set(['react', 'react-dom']);
  const visited = new Set<string>();
  const collect = (item: CatalogItem) => {
    if (visited.has(item.name)) return;
    visited.add(item.name);
    item.dependencies.forEach((d) => required.add(d));
    for (const dep of item.registryDependencies) {
      const child = items.find((i) => '@shitui/' + i.name === dep);
      if (!child) throw Error('Unresolved component dependency');
      collect(child);
    }
  };
  if (target) collect(target);
  else for (const d of ['motion', '@tabler/icons-react', 'clsx', 'tailwind-merge']) required.add(d);
  const missing = [...required].filter((d) => !deps[d]?.trim());
  const major = (d: string) => deps[d]?.trim().match(/^[~^]?(\d+)(?:\.|$)/)?.[1];
  const css = tailwind === 'unknown' ? major('tailwindcss') : tailwind;
  const notes: string[] = [];
  if (!css || !['3', '4'].includes(css))
    notes.push('Verify the Tailwind version and stylesheet configuration.');
  if (deps.react && !['18', '19'].includes(major('react')))
    notes.push('Verify React compatibility with the installed component.');
  if (deps.react && deps['react-dom'] && major('react') !== major('react-dom'))
    notes.push('Match react and react-dom major versions.');
  if (required.has('motion') && deps.motion && Number(major('motion') || 0) < 12)
    notes.push('Verify motion v12 or later for motion/react imports.');
  return {
    ready: !missing.length && !notes.length,
    scope:
      'Package presence and version hints only. Verify project settings and type-check after installation.',
    requiredDependencies: [...required],
    missingCoreDependencies: missing,
    installCommand: missing.length ? 'npm install ' + missing.join(' ') : null,
    componentCommand: target?.cliCommand,
    notes,
    cnHelperSnippet:
      "import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}",
  };
}
