import { appConfig } from '../config/app.config.js';

export class AuthStore {
  constructor(storage = globalThis.sessionStorage) {
    this.storage = storage;
  }

  get token() {
    return this.storage.getItem(appConfig.tokenKey);
  }

  setToken(token) {
    this.storage.setItem(appConfig.tokenKey, token);
  }

  clear() {
    this.storage.removeItem(appConfig.tokenKey);
  }

  get isAuthenticated() {
    return Boolean(this.token);
  }
}

export const authStore = new AuthStore();
