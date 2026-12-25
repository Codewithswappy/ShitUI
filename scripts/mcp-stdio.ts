import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { handleMcpRequest } from '../lib/mcp/core';
import { JsonRpcRequestSchema } from '../lib/mcp/schemas';
import { err } from '../lib/mcp/rpc';

const MAX_LINE_BYTES = 64 * 1024;

async function reply(payload: unknown) {
  if (!process.stdout.write(JSON.stringify(payload) + '\n')) await once(process.stdout, 'drain');
}

async function handleLine(line: string) {
  if (!line.trim()) return;
  let value: unknown;
  try {
    value = JSON.parse(line);
  } catch {
    return reply(err(null, -32700, 'Invalid JSON'));
  }
  const request = JsonRpcRequestSchema.safeParse(value);
  if (!request.success) return reply(err(null, -32600, 'Invalid JSON-RPC request'));
  const result = await handleMcpRequest(request.data);
  if (result) await reply(result);
}

async function main() {
  if (!existsSync('public/mcp/catalog.json')) await import('./generate-mcp');
  // Discard oversized frames as they arrive. Resume at the next newline.
  let pending = '';
  let bytes = 0;
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    const lines = String(chunk).split('\n');
    for (const [i, part] of lines.entries()) {
      bytes += Buffer.byteLength(part);
      if (bytes <= MAX_LINE_BYTES) pending += part;
      if (i === lines.length - 1) continue;
      if (bytes > MAX_LINE_BYTES) await reply(err(null, -32600, 'Message too large'));
      else await handleLine(pending);
      pending = '';
      bytes = 0;
    }
  }
  if (bytes > MAX_LINE_BYTES) await reply(err(null, -32600, 'Message too large'));
  else await handleLine(pending);
}

main().catch(() => {
  console.error('Unable to run ShitUI MCP. Check the working directory and generated catalog.');
  process.exitCode = 1;
});
