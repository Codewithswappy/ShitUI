import readline from 'readline';
import { z } from 'zod';
import { handleMcpRequest, type JsonRpcRequest } from '../lib/mcp/core';

const MAX_LINE_BYTES = 64 * 1024;

const JsonRpcRequestSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string().min(1).max(100),
  params: z.record(z.string(), z.unknown()).optional(),
});

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function writeJsonRpc(payload: unknown) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  if (Buffer.byteLength(trimmed, 'utf-8') > MAX_LINE_BYTES) {
    writeJsonRpc({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Message exceeds maximum size limit' },
    });
    return;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(trimmed);
  } catch {
    writeJsonRpc({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error: invalid JSON' },
    });
    return;
  }

  const parsed = JsonRpcRequestSchema.safeParse(parsedJson);
  if (!parsed.success) {
    writeJsonRpc({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' },
    });
    return;
  }

  try {
    const response = await handleMcpRequest(parsed.data as JsonRpcRequest);
    if (response) {
      writeJsonRpc(response);
    }
  } catch {
    writeJsonRpc({
      jsonrpc: '2.0',
      id: parsed.data.id ?? null,
      error: { code: -32603, message: 'Internal error' },
    });
  }
});
