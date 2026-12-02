import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { ApiClient } from '../js/clients/api.client.js';
import { AuthStore } from '../js/store/auth.store.js';
import { CatalogService } from '../js/services/catalog.service.js';
import { ArticleService } from '../js/services/article.service.js';
import { AiAssistantService } from '../js/services/aiAssistant.service.js';
import { CreateArticleDto, ToggleArticleStateDto } from '../js/dtos/article.dto.js';
import { AssistRequestDto, CreateRatingDto } from '../js/dtos/ragAssistant.dto.js';

const createMockToken = (payload) => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature`;
};

test('CatalogService fetches GET /catalogs once and maps categories, priorities and statuses', async () => {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    return {
      status: 200,
      ok: true,
      json: async () => ({
        success: true,
        data: {
          areas: [{ id: 1, name: 'TI' }],
          roles: [{ id: 1, code: 'ADMIN' }],
          categories: [{ id: 2, code: 'NET', name: 'Redes' }],
          priorityLevels: [{ id: 3, code: 'HIGH', name: 'Alta' }],
          incidentStatuses: [{ id: 1, code: 'OPEN', name: 'Abierto' }]
        }
      })
    };
  };

  const client = new ApiClient({
    baseUrl: 'http://localhost:3000/api/v1',
    fetchImpl,
    store: { token: null }
  });
  const catalogs = new CatalogService(client);

  const [categories, priorities, statuses] = await Promise.all([
    catalogs.getCategories(),
    catalogs.getPriorities(),
    catalogs.getStatuses()
  ]);

  assert.equal(calls.length, 1);
  assert.equal(calls[0], 'http://localhost:3000/api/v1/catalogs');
  assert.deepEqual(categories, [{ id: 2, code: 'NET', name: 'Redes' }]);
  assert.deepEqual(priorities, [{ id: 3, code: 'HIGH', name: 'Alta' }]);
  assert.deepEqual(statuses, [{ id: 1, code: 'OPEN', name: 'Abierto' }]);
});

test('AuthStore decodes roleCode and evaluates hasAnyRole safely', () => {
  const memory = new Map();
  const store = new AuthStore({
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
    removeItem: (key) => memory.delete(key)
  });

  store.setToken(createMockToken({ sub: 10, roleCode: 'support_lead' }));

  assert.equal(store.isAuthenticated, true);
  assert.equal(store.roleCode, 'SUPPORT_LEAD');
  assert.equal(store.hasAnyRole(['ADMIN', 'SUPPORT_LEAD']), true);
  assert.equal(store.hasAnyRole(['REQUESTER']), false);
});

test('CreateArticleDto and ToggleArticleStateDto validate required inputs', () => {
  assert.throws(
    () => new CreateArticleDto({
      title: '   ',
      problem: 'Error VPN',
      symptoms: 'Timeout',
      cause: 'Certificado',
      solution: 'Renovar',
      categoryId: 1
    }).validate(),
    /Escribe un título/
  );

  const valid = new CreateArticleDto({
    title: 'Error VPN corporativa',
    problem: 'Fallo al autenticar',
    symptoms: 'Código 691',
    cause: 'Credencial caducada',
    solution: 'Restablecer clave en directorio activo',
    categoryId: '2'
  }).validate();

  assert.equal(valid.toJSON().categoryId, 2);

  assert.throws(
    () => new ToggleArticleStateDto({}).validate(),
    /al menos un estado/
  );
  assert.deepEqual(
    new ToggleArticleStateDto({ isVerified: true }).validate().toJSON(),
    { isVerified: true }
  );
});

test('AssistRequestDto rejects empty description (Prueba #7) and CreateRatingDto validates 1..5', () => {
  assert.throws(
    () => new AssistRequestDto({ incidentId: 1, description: '   ' }).validate(),
    /Escribe una descripción del problema/
  );

  const req = new AssistRequestDto({
    incidentId: 1,
    title: 'Office error',
    description: 'Código 0xC004F074 al activar'
  }).validate();
  assert.deepEqual(req.toJSON(), {
    description: 'Código 0xC004F074 al activar',
    title: 'Office error'
  });

  for (const invalidScore of [0, 6, 3.5, 'abc']) {
    assert.throws(
      () => new CreateRatingDto({ score: invalidScore }).validate(),
      /entre 1 y 5 estrellas/
    );
  }

  const rating = new CreateRatingDto({ score: 5, comment: '  Muy útil  ' }).validate();
  assert.deepEqual(rating.toJSON(), { score: 5, comment: 'Muy útil' });
});

test('ArticleService and AiAssistantService target expected backend endpoints and methods', async () => {
  const requests = [];
  const fetchImpl = async (url, init) => {
    requests.push({ url, method: init.method, body: init.body ? JSON.parse(init.body) : undefined });
    if (url.endsWith('/assists')) {
      return {
        status: 200,
        ok: true,
        json: async () => ({
          data: [
            {
              queryId: 9,
              responseId: 9,
              incidentId: 1,
              status: 'ANSWERED',
              suggestedSolution: 'Reiniciar servicio',
              recommendedSteps: ['Paso 1'],
              sources: [{ articleId: 1, title: 'KMS', similarityScore: 0.78 }],
              appliedThreshold: 0.6,
              modelUsed: 'gemini-2.5-flash',
              rating: null
            }
          ]
        })
      };
    }
    return {
      status: 200,
      ok: true,
      json: async () => ({
        data: {
          id: 12,
          title: 'Guía DNS',
          problem: 'Sin resolución',
          symptoms: 'NXDOMAIN',
          cause: 'Caché corrupta',
          solution: 'Ejecutar ipconfig /flushdns',
          isActive: true,
          isVerified: true,
          syncPending: false,
          category: { id: 2, code: 'NET', name: 'Redes' },
          items: []
        }
      })
    };
  };

  const client = new ApiClient({
    baseUrl: 'http://localhost:3000/api/v1',
    fetchImpl,
    store: { token: 'fake.jwt.token' }
  });

  const articleService = new ArticleService(client);
  const aiService = new AiAssistantService(client);

  await articleService.toggleArticleStatus(12, { isVerified: true });
  await articleService.syncQdrant();
  await articleService.getQdrantAudit();
  const history = await aiService.getIncidentAssists(1);
  await aiService.submitRating(9, { score: 4, comment: 'Claro' });

  assert.equal(requests[0].method, 'PATCH');
  assert.equal(requests[0].url, 'http://localhost:3000/api/v1/knowledge/12/status');
  assert.deepEqual(requests[0].body, { isVerified: true });

  assert.equal(requests[1].method, 'POST');
  assert.equal(requests[1].url, 'http://localhost:3000/api/v1/knowledge/sync-qdrant');

  assert.equal(requests[2].method, 'GET');
  assert.equal(requests[2].url, 'http://localhost:3000/api/v1/knowledge/qdrant-audit');

  assert.equal(requests[3].method, 'GET');
  assert.equal(requests[3].url, 'http://localhost:3000/api/v1/incidents/1/assists');
  assert.equal(history.length, 1);
  assert.equal(history[0].sources[0].similarityScore, 0.78);

  assert.equal(requests[4].method, 'POST');
  assert.equal(requests[4].url, 'http://localhost:3000/api/v1/ai-responses/9/rating');
  assert.deepEqual(requests[4].body, { score: 4, comment: 'Claro' });
});

test('Login pages and script do not expose hardcoded demo credential autofill buttons', () => {
  for (const relativePath of ['index.html', 'pages/login.html', 'js/pages/login.page.js']) {
    const content = readFileSync(resolve(process.cwd(), relativePath), 'utf8');
    assert.equal(
      content.includes('data-demo-role'),
      false,
      `${relativePath} no debe exponer botones de autocompletado de credenciales`
    );
    assert.equal(
      content.includes('DEMO_ACCOUNTS'),
      false,
      `${relativePath} no debe contener credenciales demo embebidas`
    );
  }
});
