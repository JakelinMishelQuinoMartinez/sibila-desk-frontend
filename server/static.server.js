import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const publicRoot = resolve(fileURLToPath(new URL('../', import.meta.url)));

const readPackageVersion = () => {
  try {
    const pkg = JSON.parse(readFileSync(resolve(publicRoot, 'package.json'), 'utf8'));
    return pkg.version ?? '0.1.0-alpha';
  } catch {
    return '0.1.0-alpha';
  }
};

const appVersion = readPackageVersion();

const routes = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/pages/login.html', 'pages/login.html'],
  ['/pages/home.html', 'pages/home.html'],
  ['/pages/dashboard.html', 'pages/dashboard.html'],
  ['/pages/incidents.html', 'pages/incidents.html'],
  ['/pages/knowledge.html', 'pages/knowledge.html'],
  ['/pages/assistant.html', 'pages/assistant.html'],
  ['/css/tokens.css', 'css/tokens.css'],
  ['/css/base.css', 'css/base.css'],
  ['/css/components.css', 'css/components.css'],
  ['/css/pages.css', 'css/pages.css'],
  ['/assets/icons.svg', 'assets/icons.svg'],
  [
    '/assets/logos/logo-sibila-desk-vertical-light.png',
    'assets/logos/logo-sibila-desk-vertical-light.png'
  ],
  [
    '/assets/logos/logo-sibila-desk-vertical-dark.png',
    'assets/logos/logo-sibila-desk-vertical-dark.png'
  ],
  [
    '/assets/logos/logo-sibila-desk-horizontal-light.png',
    'assets/logos/logo-sibila-desk-horizontal-light.png'
  ],
  [
    '/assets/logos/logo-sibila-desk-horizontal-dark.png',
    'assets/logos/logo-sibila-desk-horizontal-dark.png'
  ],
  [
    '/assets/logos/icon-sibila-desk-light-512.png',
    'assets/logos/icon-sibila-desk-light-512.png'
  ],
  [
    '/assets/logos/icon-sibila-desk-dark-512.png',
    'assets/logos/icon-sibila-desk-dark-512.png'
  ],
  ['/assets/logos/favicon.ico', 'assets/logos/favicon.ico'],
  ...[
    'js/config/app.config.js',
    'js/core/auth.guard.js',
    'js/core/base.component.js',
    'js/core/base.page.js',
    'js/core/base.service.js',
    'js/core/event.bus.js',
    'js/core/dom.sanitizer.js',
    'js/core/theme.manager.js',
    'js/core/sibilaPrompt.config.js',
    'js/core/chatCommand.parser.js',
    'js/core/knowledgeSearch.matcher.js',
    'js/clients/api.client.js',
    'js/store/auth.store.js',
    'js/dtos/auth.dto.js',
    'js/dtos/incident.dto.js',
    'js/dtos/analytics.dto.js',
    'js/dtos/article.dto.js',
    'js/dtos/ragAssistant.dto.js',
    'js/services/auth.service.js',
    'js/services/catalog.service.js',
    'js/services/incident.service.js',
    'js/services/analytics.service.js',
    'js/services/article.service.js',
    'js/services/aiAssistant.service.js',
    'js/components/navbar.component.js',
    'js/components/filter-bar.component.js',
    'js/components/kpi-card.component.js',
    'js/components/modal.component.js',
    'js/components/toast.component.js',
    'js/components/ratingStars.component.js',
    'js/components/techSheet.component.js',
    'js/pages/login.page.js',
    'js/pages/home.page.js',
    'js/pages/incidents.page.js',
    'js/pages/dashboard.page.js',
    'js/pages/knowledge.page.js',
    'js/pages/assistant.page.js',
    'js/strategies/chartRenderer.strategy.js',
    'js/strategies/chartRenderer.js',
    'js/strategies/barChart.js',
    'js/strategies/lineChart.js',
    'js/strategies/donutChart.js'
  ].map((path) => [`/${path}`, path])
]);

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.ico', 'image/x-icon']
]);

export function createStaticServer({
  port = Number(process.env.PORT || 8080),
  host = '0.0.0.0'
} = {}) {
  const server = createServer((request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    const methodAllowed = request.method === 'GET' || request.method === 'HEAD';
    const relativePath = routes.get(pathname);
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
    let apiOrigin = 'http://localhost:3000';
    try {
      apiOrigin = new URL(apiBaseUrl).origin;
    } catch {
      // Keep the default origin when the configured URL is invalid.
    }

    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const contentSecurityPolicy = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data:",
      `connect-src 'self' ${apiOrigin}`,
      "font-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'"
    ].join('; ');
    response.setHeader('Content-Security-Policy', contentSecurityPolicy);

    if (!methodAllowed) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    if (pathname === '/runtime-config.js') {
      const runtimeScript = `globalThis.__SIBILA_CONFIG__ = Object.freeze(${JSON.stringify({
        apiBaseUrl,
        appVersion
      })});\n`;
      response.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Content-Length': Buffer.byteLength(runtimeScript),
        'Cache-Control': 'no-store'
      });
      if (request.method === 'HEAD') {
        response.end();
      } else {
        response.end(runtimeScript);
      }
      return;
    }

    if (!relativePath) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
      return;
    }

    const filePath = resolve(publicRoot, relativePath);
    if (
      !filePath.startsWith(`${publicRoot}${sep}`) &&
      filePath !== publicRoot
    ) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = relativePath === 'js/config/app.config.js'
        ? `globalThis.SIBILA_API_BASE_URL = ${JSON.stringify(apiBaseUrl)};\n${readFileSync(filePath, 'utf8')}`
        : null;
      const size = body === null ? statSync(filePath).size : Buffer.byteLength(body);
      response.writeHead(200, {
        'Content-Type': mimeTypes.get(extname(filePath)) ?? 'application/octet-stream',
        'Content-Length': size,
        'Cache-Control': extname(filePath) === '.html'
          ? 'no-cache'
          : 'public, max-age=3600'
      });
      if (request.method === 'HEAD') {
        response.end();
      } else if (body !== null) {
        response.end(body);
      } else {
        createReadStream(filePath).pipe(response);
      }
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
    }
  });
  server.listen(port, host);
  return server;
}
