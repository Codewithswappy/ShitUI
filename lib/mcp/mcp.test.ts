import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { GET, OPTIONS, POST } from '../../app/api/mcp/route';
import { createCatalog } from './catalog';
import { handleMcpRequest, legacyVersions, modern, supportedVersions } from './core';
import { sidebarData } from '../sidebar-data';

const message = (method: string, params: Record<string, unknown> = {}) => ({
  jsonrpc: '2.0' as const,
  id: 7,
  method,
  params,
});
async function rpc(method: string, params: Record<string, unknown> = {}) {
  const res = await handleMcpRequest(message(method, params));
  assert.ok(res && !res.error, res?.error?.message);
  return res.result as {
    isError?: boolean;
    structuredContent?: object;
    content: { text: string }[];
    contents: { text: string }[];
    resources: { uri: string }[];
    prompts: { name: string }[];
    messages: { content: { text: string } }[];
  };
}
async function tool(name: string, args = {}) {
  const result = await rpc('tools/call', { name, arguments: args });
  assert.ok(!result.isError, result.content[0].text);
  if (result.structuredContent)
    assert.deepEqual(
      JSON.parse(result.content[0].text),
      JSON.parse(JSON.stringify(result.structuredContent))
    );
  return result.structuredContent ? JSON.parse(result.content[0].text) : result.content[0].text;
}
const url = 'http://localhost/api/mcp';
const post = (data: unknown, headers = {}) =>
  POST(
    new Request(url, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json', ...headers },
    })
  );

test('every registry item, resource, prompt and documented sidebar entry', async () => {
  const { components, count } = await tool('list_components');
  const source = JSON.parse(readFileSync('public/r/registry.json', 'utf8'));
  assert.equal(count, source.items.length);
  assert.ok(count > 0);
  const resources = (await rpc('resources/list')).resources;
  assert.equal(resources.length, count + 2);
  for (const resource of resources) {
    const body = await rpc('resources/read', { uri: resource.uri });
    assert.ok(JSON.parse(body.contents[0].text));
  }
  const prompts = (await rpc('prompts/list')).prompts;
  assert.equal(prompts.length, count + 4);
  for (const { name } of prompts) {
    const prompt = await rpc('prompts/get', { name, arguments: { accentColor: '#112233' } });
    assert.ok(prompt.messages[0].content.text.length);
  }
  for (const group of sidebarData.filter((g) => g.items[0]?.href.startsWith('/components/'))) {
    const result = await tool('list_components', { category: group.title });
    assert.deepEqual(
      result.components.map((c) => c.docsUrl).sort(),
      group.items.map((i) => 'https://shitui.in' + i.href).sort()
    );
  }
  for (const { name, cliCommand } of components) {
    const item = await tool('get_component', { name });
    assert.equal(cliCommand, 'npx shadcn@latest add @shitui/' + name);
    assert.equal(item.cliCommand, cliCommand);
    assert.deepEqual(
      item.files,
      JSON.parse(readFileSync('public/r/' + name + '.json', 'utf8')).files
    );
    const doc = await tool('get_component_docs', { name });
    assert.ok(doc.includes(cliCommand) && doc.includes('@/components/ui/' + name));
    assert.doesNotMatch(doc, /@\/app\/|<Preview|<PropsTable|<UsageGuide/);
  }
  assert.ok((await tool('whats_new')).releases.length);
});

test('search, setup, transitive dependencies, aliases and accent accuracy', async () => {
  for (const name of ['Book3D', 'Book 3D', '@shitui/book-3d']) {
    assert.equal((await tool('get_component', { name })).name, 'book-3d');
  }
  assert.equal(
    (await tool('search_components', { query: 'one time password' })).matches[0].name,
    'kinetic-otp-input'
  );
  assert.deepEqual(
    (await tool('recommend_stack', { goal: '2FA login' })).recommended.map((i) => i.name),
    ['kinetic-otp-input']
  );
  assert.equal(
    (await tool('check_project_setup', { dependencies: { motion: '12' } })).ready,
    false
  );
  const setup = await tool('check_project_setup', { name: 'liquid-wave-lazy' });
  assert.ok(setup.missingCoreDependencies.includes('three'));
  assert.ok(!setup.missingCoreDependencies.includes('motion'));
  const deps = { react: '19', 'react-dom': '19', three: '0.180', tailwindcss: '4' };
  assert.ok((await tool('check_project_setup', { name: 'liquid-wave', dependencies: deps })).ready);
  const accentColor = '#ab1234';
  assert.deepEqual(
    (await tool('get_component', { name: 'liquid-button', accentColor })).themeApplied
      .suggestedProps,
    { backgroundColor: 'bg-[#ab1234]' }
  );
  const themed = await tool('get_component', { name: 'kinetic-otp-input', accentColor });
  assert.ok(themed.themeApplied.applied && themed.files[0].content.includes(accentColor));
  assert.equal(
    (await tool('get_component', { name: 'book-3d', accentColor })).themeApplied.applied,
    false
  );
  assert.ok(
    !(await tool('get_component', { name: 'kinetic-otp-input' })).files[0].content.includes(
      accentColor
    )
  );
});

test('Worker binding, index reuse, explicit missing asset errors', async () => {
  let loads = 0;
  const catalog = createCatalog({
    fetch: async (url) => {
      const p = new URL(url).pathname;
      if (p.endsWith('catalog.json')) loads++;
      return new Response(readFileSync('public' + p, 'utf8'));
    },
  });
  assert.ok((await catalog.component('liquid-button'))?.files.length);
  assert.ok((await catalog.docs('liquid-button'))?.includes('Liquid Button'));
  assert.equal(loads, 1);
  const missing = createCatalog({ fetch: async () => new Response(null, { status: 404 }) });
  const res = await handleMcpRequest(message('tools/call', { name: 'list_components' }), missing);
  assert.equal(res?.error?.code, -32603);
});

test('HTTP versions, discovery, notifications, limits and browser origins', async () => {
  for (const protocolVersion of legacyVersions) {
    const r = await post(message('initialize', { protocolVersion }));
    assert.equal((await r.json()).result.protocolVersion, protocolVersion);
  }
  const headers = { 'MCP-Protocol-Version': modern, 'Mcp-Method': 'server/discover' };
  const _meta = {
    'io.modelcontextprotocol/protocolVersion': modern,
    'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' },
    'io.modelcontextprotocol/clientCapabilities': {},
  };
  const discover = message('server/discover', { _meta });
  const r = await post(discover, headers);
  assert.deepEqual((await r.json()).result.supportedVersions, supportedVersions);
  assert.equal((await post(discover, { 'MCP-Protocol-Version': modern })).status, 400);
  const call = message('tools/call', { _meta, name: 'list_components' });
  const modernCall = await post(call, {
    ...headers,
    'Mcp-Method': 'tools/call',
    'Mcp-Name': 'list_components',
  });
  assert.equal((await modernCall.json()).result.resultType, 'complete');
  assert.equal((await post(message('ping'), { 'MCP-Protocol-Version': 'unknown' })).status, 400);
  const notification = { jsonrpc: '2.0', method: 'notifications/initialized' };
  assert.equal((await post(notification)).status, 202);
  assert.equal((await (await post([notification, message('ping')])).json()).length, 1);
  assert.equal((await post(Array(11).fill(notification))).status, 400);
  assert.equal((await post('x'.repeat(65537))).status, 413);
  assert.equal((await post({}, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post(message('ping'), { origin: 'https://example.invalid' })).status, 403);
  assert.equal(
    (await OPTIONS(new Request(url, { headers: { origin: 'https://shitui.in' } }))).status,
    204
  );
  assert.equal((await GET(new Request(url, { headers: { origin: 'null' } }))).status, 403);
  for (const accept of ['*/*', 'text/event-stream']) {
    const stream = await GET(
      new Request(url, {
        headers: { accept, 'MCP-Protocol-Version': accept === '*/*' ? '2024-11-05' : '2025-03-26' },
      })
    );
    assert.match(stream.headers.get('content-type')!, /text\/event-stream/);
    const reader = stream.body!.getReader();
    assert.match(new TextDecoder().decode((await reader.read()).value), /retry: 10000/);
    await reader.cancel();
  }
  for (const name of ['../registry', 'a/b', '%2e%2e']) {
    const res = await post(message('tools/call', { name: 'get_component', arguments: { name } }));
    assert.equal((await res.json()).error.code, -32602);
  }
  const requests = Array(10).fill(message('ping'));
  for (let n = 0; n < 6; n++)
    assert.equal((await post(requests, { 'x-forwarded-for': 'local-limit' })).status, 200);
  const limited = await post(message('ping'), { 'x-forwarded-for': 'local-limit' });
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.has('retry-after'));
});

test('stdio keeps stdout protocol-only', () => {
  const run = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/mcp-stdio.ts'], {
    input:
      [
        message('initialize'),
        message('tools/list'),
        message('tools/call', { name: 'search_components', arguments: { query: 'button' } }),
      ]
        .map((m) => JSON.stringify(m))
        .join('\n') + '\n',
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(run.status, 0, run.stderr);
  const replies = run.stdout
    .trim()
    .split('\n')
    .map((s) => JSON.parse(s));
  assert.equal(replies.length, 3);
  assert.ok(replies.some((r) => r.result.tools?.length === 7));
  assert.ok(replies.some((r) => r.result.structuredContent?.matches?.length));
});
