import { appConfig } from '../config/app.config.js';

export class AuthStore {
  constructor(storage = globalThis.sessionStorage) {
    this.storage = storage;
  }

  get token() {
    return this.storage?.getItem(appConfig.tokenKey) ?? null;
  }

  setToken(token) {
    this.storage?.setItem(appConfig.tokenKey, token);
  }

  clear() {
    this.storage?.removeItem(appConfig.tokenKey);
  }

  get isAuthenticated() {
    return Boolean(this.token);
  }

  get payload() {
    try {
      const segment = this.token?.split('.')[1];
      if (!segment) {
        return null;
      }
      const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const raw = typeof globalThis.atob === 'function'
        ? globalThis.atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  get roleCode() {
    const decoded = this.payload;
    if (!decoded) {
      return '';
    }
    return String(decoded.roleCode ?? decoded.role ?? decoded.user?.roleCode ?? '').toUpperCase();
  }

  hasAnyRole(roles) {
    const role = this.roleCode;
    if (!role) {
      return false;
    }
    const allowed = roles instanceof Set ? roles : new Set(roles);
    return allowed.has(role);
  }
}

export const authStore = new AuthStore();
