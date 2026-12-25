import { getCloudflareContext } from '@opennextjs/cloudflare';
import { createCatalog, localCatalog, type Assets } from './catalog';
import { modern, supportedVersions, versionOf, unsupported, type JsonRpcRequest } from './core';
import { err } from './rpc';

type Limiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = { ASSETS?: Assets; MCP_CALLS?: Limiter; MCP_CONNECTIONS?: Limiter };
const catalogs = new WeakMap<Assets, ReturnType<typeof createCatalog>>();
function bindings(): Bindings {
  try {
    return getCloudflareContext().env as Bindings;
  } catch {
    // Plain Next.js and the CLI have no Worker request context.
    return {};
  }
}

const origins = new Set([
  'https://shitui.in',
  'https://www.shitui.in',
  'https://claude.ai',
  'https://chatgpt.com',
  'https://vscode.dev',
  'https://github.dev',
  ...(process.env.MCP_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean),
]);
export function responseHeaders(req: Request) {
  const origin = req.headers.get('origin');
  const local =
    process.env.NODE_ENV !== 'production' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin ?? '');
  if (origin !== null && !origins.has(origin) && !local) return null;
  const headers = new Headers({
    'Cache-Control': 'no-store',
    Vary: 'Origin, Accept, MCP-Protocol-Version',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Last-Event-ID',
    'Access-Control-Expose-Headers': 'Retry-After',
  });
  if (origin) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

// Bounded fallback for Node and local previews without Cloudflare bindings.
const windows = new Map<string, { count: number; until: number }>();
function localLimit(key: string, max: number) {
  const now = Date.now();
  let window = windows.get(key);
  if (!window || window.until <= now) {
    if (windows.size >= 4096) windows.delete(windows.keys().next().value!);
    window = { count: 0, until: now + 60_000 };
    windows.set(key, window);
  }
  return ++window.count <= max;
}

export function requestContext(req: Request) {
  const env = bindings();
  const ip = env.ASSETS
    ? req.headers.get('cf-connecting-ip')
    : req.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
  const isGet = req.method !== 'POST';
  const limiter = isGet ? env.MCP_CONNECTIONS : env.MCP_CALLS;
  const key = (isGet ? 'connections:' : 'calls:') + (ip || 'local');
  let catalog = localCatalog;
  if (env.ASSETS) {
    catalog = catalogs.get(env.ASSETS) ?? createCatalog(env.ASSETS);
    catalogs.set(env.ASSETS, catalog);
  }
  async function allow() {
    if (limiter) {
      try {
        return (await limiter.limit({ key })).success;
      } catch {
        console.warn('MCP rate limiter unavailable. Using local limit.');
      }
    }
    return localLimit(key, isGet ? 30 : 60);
  }
  return { catalog, allow };
}

export const maxBytes = 64 * 1024;
export async function readBody(req: Request) {
  if (Number(req.headers.get('content-length')) > maxBytes) return null;
  const reader = req.body?.getReader();
  if (!reader) return '';
  let size = 0;
  let text = '';
  const decoder = new TextDecoder('utf-8', { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export function validateHeaders(headers: Headers, request: JsonRpcRequest) {
  const version = headers.get('mcp-protocol-version');
  const metaVersion = versionOf(request);
  if (version !== null && !supportedVersions.includes(version))
    return unsupported(request.id, version);
  const method = headers.get('mcp-method');
  const name = headers.get('mcp-name');
  const expected =
    request.method === 'resources/read'
      ? request.params?.uri
      : ['tools/call', 'prompts/get'].includes(request.method)
        ? request.params?.name
        : undefined;
  const strict = version === modern || metaVersion !== undefined;
  if (
    (strict &&
      (version !== metaVersion || method !== request.method || name !== (expected ?? null))) ||
    (method !== null && method !== request.method) ||
    (name !== null && name !== expected)
  ) {
    return err(request.id ?? null, -32020, 'MCP headers do not match request');
  }
  return null;
}
