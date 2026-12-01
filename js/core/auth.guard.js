import { authStore } from '../store/auth.store.js';

export class AuthGuard {
  static requireSession({ redirectTo = '/index.html' } = {}) {
    if (authStore.isAuthenticated) {
      return true;
    }
    globalThis.location.assign(redirectTo);
    return false;
  }

  static redirectIfAuthenticated({ redirectTo = '/pages/incidents.html' } = {}) {
    if (!authStore.isAuthenticated) {
      return false;
    }
    globalThis.location.assign(redirectTo);
    return true;
  }
}
