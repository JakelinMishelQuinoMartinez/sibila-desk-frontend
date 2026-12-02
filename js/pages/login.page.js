import { apiClient } from '../clients/api.client.js';
import { BasePage } from '../core/base.page.js';
import { AuthGuard } from '../core/auth.guard.js';
import { ThemeManager } from '../core/theme.manager.js';
import { AuthService } from '../services/auth.service.js';

const DEMO_ACCOUNTS = Object.freeze({
  ADMIN: Object.freeze({
    email: 'admin@sibiladesk.local',
    password: 'SibilaAdmin2026!'
  }),
  SUPPORT_LEAD: Object.freeze({
    email: 'lead.support@sibiladesk.local',
    password: 'SibilaLead2026!'
  }),
  SUPPORT_TECH: Object.freeze({
    email: 'tech.software@sibiladesk.local',
    password: 'SibilaTech2026!'
  }),
  REQUESTER: Object.freeze({
    email: 'ops.requester1@sibiladesk.local',
    password: 'SibilaReq2026!'
  })
});

class LoginPage extends BasePage {
  constructor() {
    super();
    this.authService = new AuthService(apiClient);
    this.themeManager = new ThemeManager();
  }

  mount() {
    this.themeManager.init();
    if (AuthGuard.redirectIfAuthenticated({ redirectTo: '/pages/home.html' })) {
      return;
    }
    const form = this.root.querySelector('#login-form');
    if (!form) {
      return;
    }
    form.addEventListener('submit', (event) => this.handleSubmit(event, form));
    this.bindDemoAccounts(form);
  }

  bindDemoAccounts(form) {
    const buttons = this.root.querySelectorAll('[data-demo-role]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const account = DEMO_ACCOUNTS[button.dataset.demoRole];
        if (!account) {
          return;
        }
        form.elements.email.value = account.email;
        form.elements.password.value = account.password;
        form.elements.email.removeAttribute('aria-invalid');
        form.elements.password.removeAttribute('aria-invalid');
        const error = this.root.querySelector('#login-error');
        if (error) {
          error.textContent = '';
        }
        const submit = form.querySelector('[type="submit"]');
        if (submit) {
          submit.focus();
        }
      });
    }
  }

  async handleSubmit(event, form) {
    event.preventDefault();
    const email = form.elements.email;
    const password = form.elements.password;
    const error = this.root.querySelector('#login-error');
    const submit = form.querySelector('[type="submit"]');
    error.textContent = '';
    email.removeAttribute('aria-invalid');
    password.removeAttribute('aria-invalid');
    submit.disabled = true;
    submit.textContent = 'Verificando…';
    try {
      await this.authService.login({ email: email.value, password: password.value });
      globalThis.location.assign('/pages/home.html');
    } catch (cause) {
      error.textContent = cause.message || 'No se pudo iniciar sesión. Inténtalo nuevamente.';
      if (cause.message?.includes('correo')) {
        email.setAttribute('aria-invalid', 'true');
      }
      if (cause.message?.includes('contraseña')) {
        password.setAttribute('aria-invalid', 'true');
      }
    } finally {
      submit.disabled = false;
      submit.textContent = 'Entrar';
    }
  }
}

new LoginPage().mount();
