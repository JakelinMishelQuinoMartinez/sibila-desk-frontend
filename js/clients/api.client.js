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
    if (auth && this.store?.token) {
      requestHeaders.set('Authorization', `Bearer ${this.store.token}`);
    }
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (response.status === 401) {
      this.store?.clear?.();
      const pathname = globalThis.location?.pathname ?? '';
      if (
        globalThis.location?.assign &&
        pathname !== '/index.html' &&
        pathname !== '/' &&
        pathname !== '/pages/login.html'
      ) {
        globalThis.location.assign('/index.html');
      }
      const unauthorizedError = new Error('Tu sesión expiró. Inicia sesión nuevamente.');
      unauthorizedError.status = 401;
      throw unauthorizedError;
    }
    const payload = response.status === 204
      ? null
      : await response.json().catch(() => null);
    if (!response.ok) {
      const apiError = new Error(payload?.message || `Error de API (${response.status})`);
      apiError.status = response.status;
      apiError.payload = payload;
      throw apiError;
    }
    return payload;
  }

  get(path, options) {
    return this.request(path, options);
  }

  post(path, body, options = {}) {
    return this.request(path, { ...options, method: 'POST', body });
  }

  put(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PUT', body });
  }

  patch(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PATCH', body });
  }
}

export const apiClient = new ApiClient();
