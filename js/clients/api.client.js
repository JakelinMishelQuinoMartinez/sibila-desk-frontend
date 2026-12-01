import { appConfig } from '../config/app.config.js';
import { authStore } from '../store/auth.store.js';

export class ApiClient {
  constructor({
    baseUrl = appConfig.apiBaseUrl,
    fetchImpl = globalThis.fetch,
    store = authStore
  } = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.fetchImpl = fetchImpl.bind(globalThis);
    this.store = store;
  }

  async request(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
    const requestHeaders = new Headers(headers);
    if (body !== undefined) {
      requestHeaders.set('Content-Type', 'application/json');
    }
    if (auth && this.store.token) {
      requestHeaders.set('Authorization', `Bearer ${this.store.token}`);
    }
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (response.status === 401) {
      this.store.clear();
      if (
        globalThis.location.pathname !== '/index.html' &&
        globalThis.location.pathname !== '/'
      ) {
        globalThis.location.assign('/index.html');
      }
      throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
    }
    const payload = response.status === 204
      ? null
      : await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(payload?.message || `Error de API (${response.status})`);
    }
    return payload;
  }

  get(path, options) {
    return this.request(path, options);
  }

  post(path, body, options = {}) {
    return this.request(path, { ...options, method: 'POST', body });
  }
}

export const apiClient = new ApiClient();
