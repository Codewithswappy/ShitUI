import fs from 'fs';
import path from 'path';
import { installSource } from '../lib/component-paths';

const componentsDir = path.join(process.cwd(), 'components/ui');
const registryDir = path.join(process.cwd(), 'public/r');

interface RegistryComponent {
  sourceName: string;
  $schema?: string;
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  files: Array<{
    path: string;
    content: string;
    type: string;
    target?: string;
  }>;
}

const COMPONENT_TITLES: Record<string, string> = {
  'kinetic-otp-input': 'Kinetic OTP Input',
  'invite-field': 'Invite Field & Avatar Stack',
  'ai-message-feedback': 'AI Message Feedback',
  'split-faq': 'Split FAQ',
  'book-3d': 'Book 3D',
  'animated-tab': 'Animated Tab',
  'dynamic-island-nav': 'Dynamic Island Navigation',
  'interactive-contact-button': 'Interactive Contact Button',
  'floating-navigation': 'Floating Navigation',
  'liquid-button': 'Liquid Button',
  'liquid-tooltip': 'Liquid Tooltip',
  'liquid-wave': 'Liquid Wave',
  'liquid-wave-lazy': 'Liquid Wave Lazy',
  'loading-spinner': 'Loading Spinner',
  'magnetic-scatter-text': 'Magnetic Scatter Text',
  'premium-button': 'Premium Button',
  'retro-pixel-button': 'Retro Pixel Button',
  'sound-text': 'Sound Text',
  'toast-tabs': 'Toast Tabs',
  'vapor-smoke-text': 'Vapor Smoke Text',
  'word-magnet': 'Word Magnet',
};

const COMPONENT_DESCRIPTIONS: Record<string, string> = {
  'kinetic-otp-input':
    '6-digit verification code input with sliding magnetic focus ring, left-to-right shimmer verification wave, green confirmation glow, merged Verified state, and error collapse-shake.',
  'invite-field':
    'Overlapping avatar stack and native SwiftUI-style invite key that fluidly morphs into an email field, launching new teammates physically into the stack.',
  'ai-message-feedback': 'Compact AI chat message action bar featuring morphing copy, version switcher pagination, thumbs up/down reason sheet, and audio playback equalizer.',
  'animated-tab': 'A set of animated navigation tabs with smooth sliding pill highlight.',
  'book-3d': 'An interactive 3D book component with realistic hover perspective tilt.',
  'dynamic-island-nav': 'An iOS-inspired adaptive Dynamic Island navigation bar with fluid physics.',
  'floating-navigation': 'A sleek floating navigation bar with fluid hover pill.',
  'interactive-contact-button': 'A tactile floating contact button that expands into an interactive profile card.',
  'liquid-button': 'An interactive gooey liquid dripping hover effect button.',
  'liquid-tooltip': 'A fluid liquid-expanding tooltip with smooth spring physics.',
  'liquid-wave': 'A smooth canvas-based interactive liquid wave fluid simulation.',
  'liquid-wave-lazy': 'Lazy-loaded interactive liquid wave canvas component.',
  'loading-spinner': 'A modern neon ring spinner with smooth cubic-bezier rotation.',
  'magnetic-scatter-text': 'Interactive text characters that scatter dynamically from cursor.',
  'premium-button': 'A luxury gradient border button with subtle shimmer glow.',
  'retro-pixel-button': 'A playful 8-bit retro arcade pixel button with press animation.',
  'sound-text': 'Animated typography that synchronizes with audio frequencies.',
  'split-faq': 'Grouped FAQ that splits on click. Open question detaches into its own card while others regroup and merge back.',
  'toast-tabs': 'Interactive toast-styled notification tabs with spring animations.',
  'vapor-smoke-text': 'Atmospheric vapor and smoke particle text distortion effect.',
  'word-magnet': 'Interactive magnetic word clouds that attract toward the cursor.',
};

// Convert kebab-case filename to human-readable title
function kebabToTitle(kebab: string): string {
  if (COMPONENT_TITLES[kebab]) return COMPONENT_TITLES[kebab];
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => (part.toLowerCase() === 'ai' ? 'AI' : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(' ');
}

function kebabToPascal(kebab: string): string {
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

// Map of packages that need @types/* packages
const TYPE_PACKAGES_MAP: Record<string, string> = {
  react: '@types/react',
  'react-dom': '@types/react-dom',
  node: '@types/node',
  three: '@types/three',
};

function extractDeps(content: string): { deps: string[]; registryDeps: string[] } {
  const deps = new Set<string>();
  const registryDeps = new Set<string>();
  const regex = /(?:from\s+|import\(\s*)['"]([^'"]+)['"]/g;
  let match;

  while ((match = regex.exec(content)) !== null) {
    const importPath = match[1];

    if (importPath.startsWith('@/components/ui/')) {
      const compName = importPath.split('/').pop();
      if (compName) registryDeps.add(`@shitui/${compName}`);
    } else if (!importPath.startsWith('.') && !importPath.startsWith('@/')) {
      let packageName = importPath;
      if (packageName.startsWith('@')) {
        const parts = packageName.split('/');
        packageName = parts.length > 1 ? `${parts[0]}/${parts[1]}` : parts[0];
      } else {
        packageName = importPath.split('/')[0];
      }
      if (packageName && !['fs', 'path', 'url', 'crypto', 'stream'].includes(packageName)) {
        deps.add(packageName);
      }
    }
  }
  return { deps: Array.from(deps), registryDeps: Array.from(registryDeps) };
}

function getDevDeps(deps: string[]): string[] {
  const devDeps = new Set<string>();
  deps.forEach((dep) => {
    if (TYPE_PACKAGES_MAP[dep]) {
      devDeps.add(TYPE_PACKAGES_MAP[dep]);
    }
  });
  return Array.from(devDeps);
}

function generate() {
  const components: RegistryComponent[] = [];
  const slugs = new Set<string>();

  // Source categories stay internal. Each registry item installs as a single UI file.
  for (const category of fs.readdirSync(componentsDir, { withFileTypes: true })) {
    if (!category.isDirectory()) continue;
    const dir = path.join(componentsDir, category.name);
    for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.tsx') || file.name.endsWith('.test.tsx')) continue;
      const name = path.basename(file.name, '.tsx');
      const sourceName = kebabToPascal(name);
      if (slugs.has(name)) throw new Error('Duplicate component slug: ' + name);
      slugs.add(name);

      const source = fs.readFileSync(path.join(dir, file.name), 'utf8');
      const { deps, registryDeps } = extractDeps(source);
      const devDeps = getDevDeps(deps);
      const title = kebabToTitle(name);
      components.push({
        sourceName,
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        name,
        type: 'registry:ui',
        title,
        description: COMPONENT_DESCRIPTIONS[name] || title + ' component for React.',
        dependencies: deps,
        devDependencies: devDeps.length > 0 ? devDeps : undefined,
        registryDependencies: registryDeps,
        files: [{ path: `ui/${name}.tsx`, content: installSource(source), type: 'registry:ui' }],
      });
    }
  }

  if (!components.length) throw new Error('No components found in ' + componentsDir);
  for (const item of components) {
    for (const url of item.registryDependencies ?? []) {
      if (!slugs.has(path.basename(url, '.json'))) throw new Error('Missing dependency: ' + url);
    }
  }

  components.sort((a, b) => a.name.localeCompare(b.name));
  fs.mkdirSync(registryDir, { recursive: true });
  const expected = new Set(['registry.json', 'index.json']);
  for (const { sourceName, ...item } of components) {
    const json = JSON.stringify(item, null, 2);
    // Keep existing PascalCase and lowercase aliases for old install URLs.
    for (const alias of new Set([item.name, sourceName, sourceName.toLowerCase()])) {
      const file = alias + '.json';
      expected.add(file);
      fs.writeFileSync(path.join(registryDir, file), json);
    }
  }

  // Write official shadcn registry root: public/r/registry.json
  const shadcnRegistry = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'shitui',
    homepage: 'https://shitui.in',
    items: components.map((clean) => {
      return {
        name: clean.name,
        type: clean.type,
        title: clean.title,
        description: clean.description,
        dependencies: clean.dependencies,
        registryDependencies: clean.registryDependencies,
        files: clean.files.map((f) => ({
          path: f.path,
          type: f.type,
        })),
      };
    }),
  };
  fs.writeFileSync(path.join(registryDir, 'registry.json'), JSON.stringify(shadcnRegistry, null, 2));

  // Write index.json for backward compatibility with CLI & @shitui registry format
  fs.writeFileSync(
    path.join(registryDir, 'index.json'),
    JSON.stringify(
      {
        name: '@shitui',
        components: components.map((c) => c.name),
      },
      null,
      2
    )
  );

  for (const file of fs.readdirSync(registryDir)) {
    if (file.endsWith('.json') && !expected.has(file)) fs.unlinkSync(path.join(registryDir, file));
  }

  console.log(`✅ Generated shadcn-compatible registry for ${components.length} components`);
}

generate();
