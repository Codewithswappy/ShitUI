import {
  getAllMcpPrompts,
  handleMcpRequest,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  MCP_TOOLS,
  modern,
  supportedVersions,
  type JsonRpcResponse,
} from '@/lib/mcp/core';
import { JsonRpcRequestSchema } from '@/lib/mcp/schemas';
import { err } from '@/lib/mcp/rpc';
import { readBody, requestContext, responseHeaders, validateHeaders } from '@/lib/mcp/security';

function forbidden() {
  return new Response(null, {
    status: 403,
    headers: { 'Cache-Control': 'no-store', Vary: 'Origin' },
  });
}

function rateLimited(headers: Headers) {
  headers.set('Retry-After', '60');
  return Response.json(err(null, -32000, 'Too many requests. Retry in 60 seconds.'), {
    status: 429,
    headers,
  });
}

export async function OPTIONS(req: Request) {
  const headers = responseHeaders(req);
  return headers ? new Response(null, { status: 204, headers }) : forbidden();
}

function acceptsEventStream(headers: Headers) {
  const accept = headers.get('accept')?.trim() ?? '';
  // Codex sends a wildcard for its MCP notification stream. Keep ordinary
  // wildcard requests (e.g. curl) on the JSON metadata response.
  if (accept === '*/*' && headers.has('mcp-protocol-version')) return true;

  return accept
    .toLowerCase()
    .split(',')
    .some((entry) => {
      const [type, ...params] = entry.split(';');
      if (type.trim() !== 'text/event-stream') return false;
      const quality = params.find((param) => /^\s*q\s*=/.test(param));
      return quality === undefined || Number(quality.split('=')[1]) > 0;
    });
}

function openEventStream(signal: AbortSignal, headers: Headers) {
  // Tool replies travel over POST. SSE comments keep the optional notification
  // stream open without sending a fake JSON-RPC message to the client.
  const encoder = new TextEncoder();
  const heartbeat = encoder.encode(': keep-alive\n\n');
  let cleanup: () => void;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      if (signal.aborted) {
        controller.close();
        return;
      }

      // Suggest a 10-second delay if the connection is interrupted.
      controller.enqueue(encoder.encode(': connected\nretry: 10000\n\n'));
      const timer = setInterval(() => {
        if ((controller.desiredSize ?? 0) > 0) controller.enqueue(heartbeat);
      }, 15_000);

      const onAbort = () => {
        cleanup();
        controller.close();
      };
      cleanup = () => {
        clearInterval(timer);
        signal.removeEventListener('abort', onAbort);
      };
      signal.addEventListener('abort', onAbort, { once: true });
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      ...Object.fromEntries(headers),
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}

export async function GET(req: Request) {
  const headers = responseHeaders(req);
  if (!headers) return forbidden();
  const ctx = requestContext(req);
  if (!(await ctx.allow())) return rateLimited(headers);
  const version = req.headers.get('mcp-protocol-version');
  // Codex can open its notification stream with the legacy header before
  // initialize completes, even while negotiating 2025-06-18 for POST.
  const streaming = req.method === 'GET' && acceptsEventStream(req.headers);
  const legacyStream = streaming && version === '2024-11-05';
  if (version && !legacyStream && !supportedVersions.includes(version)) {
    return Response.json(
      err(null, -32022, 'Unsupported protocol version', {
        supported: supportedVersions,
        requested: version,
      }),
      { status: 400, headers }
    );
  }
  if (streaming) {
    if (version === modern) {
      headers.set('Allow', 'POST, OPTIONS');
      return new Response(null, { status: 405, headers });
    }
    return openEventStream(req.signal, headers);
  }
  try {
    return Response.json(
      {
        server: MCP_SERVER_INFO,
        protocolVersion: MCP_PROTOCOL_VERSION,
        supportedVersions,
        transport: 'streamable-http',
        endpoint: '/api/mcp',
        tools: MCP_TOOLS.map(({ name, description }) => ({ name, description })),
        prompts: (await getAllMcpPrompts(ctx.catalog)).map(({ name, description }) => ({
          name,
          description,
        })),
        configExample: { mcpServers: { shitui: { url: 'https://shitui.in/api/mcp' } } },
      },
      { headers }
    );
  } catch {
    return Response.json(err(null, -32603, 'ShitUI data unavailable'), { status: 503, headers });
  }
}

export async function POST(req: Request) {
  const headers = responseHeaders(req);
  if (!headers) return forbidden();
  const ctx = requestContext(req);
  if (!(await ctx.allow())) return rateLimited(headers);
  const fail = (status: number, message: string, code = -32600) =>
    Response.json(err(null, code, message), { status, headers });
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return fail(415, 'Expected application/json');
  }
  let body: unknown;
  try {
    const text = await readBody(req);
    if (text === null) return fail(413, 'Payload too large');
    body = JSON.parse(text);
  } catch {
    return fail(400, 'Invalid JSON', -32700);
  }
  const batch = Array.isArray(body);
  const messages = Array.isArray(body) ? body : [body];
  const version = req.headers.get('mcp-protocol-version');
  if (
    !messages.length ||
    messages.length > 10 ||
    (batch && version && version !== MCP_PROTOCOL_VERSION)
  ) {
    return fail(400, 'Expected one request or a legacy batch of up to 10');
  }
  const replies: JsonRpcResponse[] = [];
  for (let i = 0; i < messages.length; i++) {
    if (i && !(await ctx.allow())) return rateLimited(headers);
    const parsed = JsonRpcRequestSchema.safeParse(messages[i]);
    if (!parsed.success) {
      if (!batch) return fail(400, 'Invalid JSON-RPC request');
      replies.push(err(null, -32600, 'Invalid JSON-RPC request'));
      continue;
    }
    const invalid = validateHeaders(req.headers, parsed.data);
    if (invalid) return Response.json(invalid, { status: 400, headers });
    const response = await handleMcpRequest(parsed.data, ctx.catalog);
    if (response) replies.push(response);
  }
  if (!replies.length) return new Response(null, { status: 202, headers });
  const status = version === modern && replies[0].error?.code === -32601 ? 404 : 200;
  return Response.json(batch ? replies : replies[0], { status, headers });
}
