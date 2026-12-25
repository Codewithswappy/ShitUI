import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type Component = {
  name: string;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  devDependencies?: string[];
  files: Array<{ path: string; content: string; type: string; target?: string }>;
};
export type CatalogItem = Omit<Component, 'files'> & {
  category: string;
  tags: string[];
  docsUrl: string;
  cliCommand: string;
};
type Manifest = { items: CatalogItem[]; name: string; homepage: string };
export type Assets = { fetch: (url: string) => Promise<Response> };
export const installCommand = (name: string) => 'npx shadcn@latest add @shitui/' + name;
export const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function createCatalog(assets?: Assets) {
  // Only cache resolved public metadata. Worker request streams cannot cross request boundaries.
  let manifest: Manifest | undefined;
  async function load(file: string) {
    if (!assets) return readFile(path.join(process.cwd(), 'public', file), 'utf8');
    const res = await assets.fetch('https://shitui.in/' + file);
    if (!res.ok) throw Error('Missing MCP asset');
    return res.text();
  }
  async function index() {
    if (manifest) return manifest;
    const data: Manifest = JSON.parse(await load('mcp/catalog.json'));
    if (
      !Array.isArray(data.items) ||
      !data.items.length ||
      data.items.some((i) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(i.name))
    )
      throw Error('Invalid catalog');
    manifest = data;
    return data;
  }
  async function find(name: string) {
    const slug = key(name);
    return (await index()).items.find((item) => key(item.name) === slug);
  }
  return {
    index,
    find,
    async component(name: string) {
      const item = await find(name);
      if (!item) return null;
      const result: Component = JSON.parse(await load('r/' + item.name + '.json'));
      if (result.name !== item.name || !result.files?.[0]?.content)
        throw Error('Invalid component');
      return result;
    },
    async docs(name: string) {
      const item = await find(name);
      if (!item) return null;
      const text = await load('mcp/' + item.name + '.md');
      if (!text.startsWith('# ')) throw Error('Missing documentation');
      return text;
    },
    async changelog() {
      const data = JSON.parse(await load('mcp/changelog.json'));
      if (!Array.isArray(data.versions)) throw Error('Invalid changelog');
      return data;
    },
  };
}
export type Catalog = ReturnType<typeof createCatalog>;
export const localCatalog = createCatalog();
