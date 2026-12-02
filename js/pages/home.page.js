import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { AuthService } from '../services/auth.service.js';
import { authStore } from '../store/auth.store.js';

const TI_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);

class HomePage extends BasePage {
  mount() {
    if (!AuthGuard.requireSession()) {
      return;
    }
    const roleCode = authStore.roleCode;
    new NavbarComponent(this.root.querySelector('[data-navbar]'), {
      roleCode,
      onLogout: () => {
        new AuthService(apiClient).logout();
        globalThis.location.assign('/index.html');
      }
    }).render();
    new ThemeManager().init();

    if (roleCode && !TI_ROLES.has(roleCode)) {
      this.root.querySelectorAll('[data-ti-only]').forEach((node) => {
        node.hidden = true;
      });
    }
  }
}

new HomePage().mount();
