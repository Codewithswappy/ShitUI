import fs from 'node:fs';
import path from 'node:path';
import { COMPONENT_SOURCES } from './component-sources';
import { installSource } from './component-paths';

export function getComponentSource(componentNameOrSlug: string): string {
  if (!componentNameOrSlug || typeof componentNameOrSlug !== 'string') {
    return '';
  }

  const cleanName = componentNameOrSlug.trim();
  const baseName = cleanName.split('/').pop() || cleanName;
  const normalized = baseName.toLowerCase().replace(/[^a-z0-9]/g, '');

  const bundledSource =
    COMPONENT_SOURCES[normalized] ||
    COMPONENT_SOURCES[normalized.replace(/s$/, '')] ||
    COMPONENT_SOURCES[`${normalized}s`];

  if (bundledSource) {
    return bundledSource;
  }

  // A newly authored component may not be in the generated registry yet.
  const root = path.join(process.cwd(), 'components/ui');
  try {
    const keys = new Set([normalized, normalized.replace(/s$/, ''), normalized + 's']);
    for (const category of fs.readdirSync(root, { withFileTypes: true })) {
      if (!category.isDirectory()) continue;
      const dir = path.join(root, category.name);
      const file = fs.readdirSync(dir).find((name) =>
        name.endsWith('.tsx') &&
        keys.has(path.basename(name, '.tsx').toLowerCase().replace(/[^a-z0-9]/g, ''))
      );
      if (file) return installSource(fs.readFileSync(path.join(dir, file), 'utf8'));
    }
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') console.warn('[getComponentSource]', error);
  }

  return '// Component source not found for: ' + cleanName;
}

export default getComponentSource;
