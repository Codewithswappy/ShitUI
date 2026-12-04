import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getAllMcpPrompts,
  handleMcpRequest,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  MCP_TOOLS,
  type JsonRpcRequest,
  type JsonRpcResponse,
} from '@/lib/mcp/core';

const MAX_BODY_BYTES = 64 * 1024; // 64 KB cap to prevent memory/DoS abuse
const MAX_BATCH_SIZE = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;

// In-memory sliding window rate limiter per client IP
const rateLimitMap = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'anonymous';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => t > windowStart);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitMap.set(ip, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);

  // Prevent unbounded map growth across many IPs
  if (rateLimitMap.size > 5000) {
    for (const [key, times] of rateLimitMap.entries()) {
      if (times.every((t) => t <= windowStart)) {
        rateLimitMap.delete(key);
      }
    }
  }

  return { allowed: true };
}

const SECURITY_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json; charset=utf-8',
};

const JsonRpcRequestSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1).max(100),
  params: z.record(z.string(), z.unknown()).optional(),
});

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: SECURITY_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      server: MCP_SERVER_INFO,
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: 'streamable-http',
      endpoint: '/api/mcp',
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      prompts: getAllMcpPrompts().map((p) => ({ name: p.name, description: p.description })),
      configExample: {
        mcpServers: {
          shitui: {
            url: 'https://shitui.in/api/mcp',
          },
        },
      },
    },
    { status: 200, headers: SECURITY_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32000, message: 'Rate limit exceeded. Please retry shortly.' },
      },
      {
        status: 429,
        headers: {
          ...SECURITY_HEADERS,
          'Retry-After': String(rate.retryAfterSec ?? 60),
        },
      }
    );
  }

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Unsupported Media Type: expected application/json' },
      },
      { status: 415, headers: SECURITY_HEADERS }
    );
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Payload too large' },
      },
      { status: 413, headers: SECURITY_HEADERS }
    );
  }

  let rawText = '';
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Failed to read request body' } },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  if (Buffer.byteLength(rawText, 'utf-8') > MAX_BODY_BYTES) {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Payload too large' } },
      { status: 413, headers: SECURITY_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: invalid JSON' } },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  try {
    if (Array.isArray(body)) {
      if (body.length === 0 || body.length > MAX_BATCH_SIZE) {
        return NextResponse.json(
          {
            jsonrpc: '2.0',
            id: null,
            error: { code: -32600, message: `Invalid batch size (1-${MAX_BATCH_SIZE})` },
          },
          { status: 400, headers: SECURITY_HEADERS }
        );
      }

      const responses: JsonRpcResponse[] = [];
      for (const item of body) {
        const parsed = JsonRpcRequestSchema.safeParse(item);
        if (!parsed.success) {
          responses.push({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' },
          });
          continue;
        }
        const res = await handleMcpRequest(parsed.data as JsonRpcRequest);
        if (res) responses.push(res);
      }

      if (responses.length === 0) {
        return new NextResponse(null, { status: 202, headers: SECURITY_HEADERS });
      }
      return NextResponse.json(responses, { status: 200, headers: SECURITY_HEADERS });
    }

    const parsed = JsonRpcRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id: null,
          error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' },
        },
        { status: 400, headers: SECURITY_HEADERS }
      );
    }

    const res = await handleMcpRequest(parsed.data as JsonRpcRequest);
    if (!res) {
      return new NextResponse(null, { status: 202, headers: SECURITY_HEADERS });
    }

    return NextResponse.json(res, { status: 200, headers: SECURITY_HEADERS });
  } catch {
    // Never leak internal paths or stack traces to external clients
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32603, message: 'Internal error' } },
      { status: 500, headers: SECURITY_HEADERS }
    );
  }
}
