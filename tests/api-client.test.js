import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiClient } from '../js/clients/api.client.js';

test('calls the fetch implementation with the global context', async () => {
  let receiver;
  const fetchImpl = function () {
    receiver = this;
    return Promise.resolve({
      status: 200,
      ok: true,
      json: async () => ({ data: { authenticated: true } })
    });
  };
  const client = new ApiClient({
    baseUrl: 'http://localhost:3000/api/v1',
    fetchImpl,
    store: { token: null }
  });

  const response = await client.get('/auth/profile');

  assert.equal(receiver, globalThis);
  assert.deepEqual(response, { data: { authenticated: true } });
});
