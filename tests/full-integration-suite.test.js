import assert from 'node:assert/strict';
import test from 'node:test';
import { createStaticServer } from '../server/static.server.js';

const startTestServer = async () => {
  const server = createStaticServer({ port: 0, host: '127.0.0.1' });
  await new Promise((resolve) => {
    if (server.listening) resolve();
    else server.once('listening', resolve);
  });
  const address = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`
  };
};

test('Full static server integration enforces whitelist, security headers and HTML chat contracts', async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const allowedPaths = [
      '/',
      '/pages/home.html',
      '/pages/dashboard.html',
      '/pages/incidents.html',
      '/pages/knowledge.html',
      '/pages/assistant.html',
      '/js/core/chatCommand.parser.js',
      '/js/core/knowledgeSearch.matcher.js',
      '/js/core/sibilaPrompt.config.js',
      '/js/components/techSheet.component.js',
      '/js/components/ratingStars.component.js',
      '/js/services/catalog.service.js',
      '/js/services/article.service.js',
      '/js/services/aiAssistant.service.js'
    ];

    for (const path of allowedPaths) {
      const response = await fetch(`${baseUrl}${path}`);
      assert.equal(response.status, 200, `Expected 200 for ${path}, got ${response.status}`);
      assert.ok(response.headers.get('content-security-policy'), `Missing CSP on ${path}`);
      assert.equal(response.headers.get('x-frame-options'), 'DENY');
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    }

    const assistantHtml = await (await fetch(`${baseUrl}/pages/assistant.html`)).text();
    for (const requiredId of ['id="chat-composer"', 'id="tech-sheet-modal"', 'id="prompt-modal"', 'id="help-modal"']) {
      assert.ok(assistantHtml.includes(requiredId), `assistant.html missing ${requiredId}`);
    }

    const incidentsHtml = await (await fetch(`${baseUrl}/pages/incidents.html`)).text();
    for (const requiredId of ['id="incident-title"', 'id="incident-description"']) {
      assert.ok(incidentsHtml.includes(requiredId), `incidents.html missing ${requiredId}`);
    }

    const runtimeRes = await fetch(`${baseUrl}/runtime-config.js`);
    assert.equal(runtimeRes.status, 200);
    const runtimeBody = await runtimeRes.text();
    assert.match(runtimeBody, /__SIBILA_CONFIG__/);
    assert.match(runtimeBody, /apiBaseUrl/);

    for (const blockedPath of ['/package.json', '/.env', '/server/static.server.js', '/Dockerfile', '/README.md']) {
      const blockedRes = await fetch(`${baseUrl}${blockedPath}`);
      assert.equal(blockedRes.status, 404, `Expected 404 for ${blockedPath}, got ${blockedRes.status}`);
    }

    const postRes = await fetch(`${baseUrl}/`, { method: 'POST' });
    assert.equal(postRes.status, 405);
  } finally {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});
