import type { JsonRpcRequest } from './core';
import { ok, err } from './rpc';
import { type Catalog } from './catalog';
import { SafeSlugSchema } from './schemas';

export async function resources(req: JsonRpcRequest, catalog: Catalog) {
  const id = req.id ?? null;
  if (req.method === 'resources/list') {
    const manifest = await catalog.index();
    const resources = [
      {
        uri: 'shitui://registry',
        name: 'ShitUI Component Registry',
        description: 'Complete index of all official ShitUI components.',
        mimeType: 'application/json',
      },
      {
        uri: 'shitui://changelog',
        name: 'ShitUI Changelog',
        description: 'Latest releases and updates shipped to ShitUI.',
        mimeType: 'application/json',
      },
      ...(manifest.items || []).map((item) => ({
        uri: `shitui://component/${item.name}`,
        name: item.title || item.name,
        description: item.description || '',
        mimeType: 'application/json',
      })),
    ];
    return ok(id, { resources });
  }

  if (req.method === 'resources/read') {
    const uri = typeof req.params?.uri === 'string' ? req.params.uri : '';
    if (uri === 'shitui://registry') {
      const manifest = await catalog.index();
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(manifest, null, 2),
          },
        ],
      });
    }

    if (uri === 'shitui://changelog') {
      const changelog = await catalog.changelog();
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(changelog, null, 2),
          },
        ],
      });
    }

    if (uri.startsWith('shitui://component/')) {
      const rawSlug = uri.slice('shitui://component/'.length);
      const parsed = SafeSlugSchema.safeParse(rawSlug);
      if (!parsed.success) {
        return err(id, -32602, 'Invalid component URI');
      }
      const component = await catalog.component(parsed.data);
      if (!component) {
        return err(id, -32602, `Component not found: ${parsed.data}`);
      }
      return ok(id, {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(component, null, 2),
          },
        ],
      });
    }

    return err(id, -32602, 'Unknown resource URI');
  }
  return err(id, -32601, 'Unknown resource method');
}
