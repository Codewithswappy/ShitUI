import { ok, err, type JsonRpcResponse } from './rpc';
export type { JsonRpcResponse } from './rpc';
import { z } from 'zod';
import { localCatalog, type Catalog } from './catalog';
import { callTool } from './tools/call';
import { MCP_TOOLS, JsonRpcRequestSchema } from './schemas';
import { getAllMcpPrompts, getPrompt } from './prompts';
import { resources } from './resources';
export { MCP_TOOLS, getAllMcpPrompts };

export type JsonRpcRequest = z.infer<typeof JsonRpcRequestSchema>;
export const MCP_PROTOCOL_VERSION = '2025-03-26';
export const legacyVersions = ['2025-11-25', '2025-06-18', MCP_PROTOCOL_VERSION];
export const modern = '2026-07-28';
export const supportedVersions = [modern, ...legacyVersions];
export const MCP_SERVER_INFO = { name: 'shitui-mcp', version: '1.2.0' };
const capabilities = {
  tools: { listChanged: false },
  resources: { subscribe: false, listChanged: false },
  prompts: { listChanged: false },
};
const instructions =
  'Search before selecting. Check the selected component with check_project_setup using only relevant public package versions. Read get_component_docs and get_component. Use npx shadcn@latest add @shitui/<name> with user authorization. Never send secrets or the whole project.';

export function metadata(req: JsonRpcRequest) {
  return req.params?._meta as Record<string, unknown> | undefined;
}
export const versionOf = (req: JsonRpcRequest) =>
  metadata(req)?.['io.modelcontextprotocol/protocolVersion'];
export function unsupported(id: JsonRpcRequest['id'], requested: unknown) {
  return err(id ?? null, -32022, 'Unsupported protocol version', {
    requested,
    supported: supportedVersions,
  });
}

async function dispatch(req: JsonRpcRequest, catalog: Catalog): Promise<JsonRpcResponse> {
  const id = req.id ?? null;
  const params = req.params ?? {};
  switch (req.method) {
    case 'server/discover':
      return ok(id, { supportedVersions, capabilities, instructions });
    case 'ping':
      return ok(id, {});
    case 'initialize': {
      const requested = String(params.protocolVersion ?? '');
      return ok(id, {
        protocolVersion: legacyVersions.includes(requested) ? requested : MCP_PROTOCOL_VERSION,
        capabilities,
        serverInfo: MCP_SERVER_INFO,
        instructions,
      });
    }
    case 'tools/list':
      return ok(id, { tools: MCP_TOOLS });
    case 'tools/call':
      if (typeof params.name !== 'string' || !MCP_TOOLS.some((t) => t.name === params.name)) {
        return err(id, -32602, 'Unknown tool. Use tools/list.');
      }
      return ok(id, await callTool(params.name, params.arguments ?? {}, catalog));
    case 'prompts/list':
      return ok(id, { prompts: await getAllMcpPrompts(catalog) });
    case 'prompts/get':
      return getPrompt(req, catalog);
    case 'resources/templates/list':
      return ok(id, { resourceTemplates: [] });
    case 'resources/list':
    case 'resources/read':
      return resources(req, catalog);
    default:
      return err(id, -32601, 'Method not found');
  }
}

export async function handleMcpRequest(
  req: JsonRpcRequest,
  catalog = localCatalog
): Promise<JsonRpcResponse | null> {
  if (req.id === undefined || req.method.startsWith('notifications/')) return null;
  const version = versionOf(req);
  if (version !== undefined && version !== modern) return unsupported(req.id, version);
  try {
    const response = await dispatch(req, catalog);
    if ((version === modern || req.method === 'server/discover') && response.result) {
      response.result = {
        ...(response.result as object),
        resultType: 'complete',
        _meta: { 'io.modelcontextprotocol/serverInfo': MCP_SERVER_INFO },
      };
    }
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const field = error.issues[0]?.path[0];
      const label = [
        'query',
        'limit',
        'category',
        'accentColor',
        'goal',
        'name',
        'maxItems',
        'tailwindVersion',
        'dependencies',
      ].includes(String(field))
        ? ' for ' + String(field)
        : '';
      return err(
        req.id,
        -32602,
        'Invalid parameters' + label + '. See tools/list for accepted values.'
      );
    }
    console.error('MCP public asset or handler unavailable');
    return err(req.id, -32603, 'ShitUI data unavailable. Retry later.');
  }
}
