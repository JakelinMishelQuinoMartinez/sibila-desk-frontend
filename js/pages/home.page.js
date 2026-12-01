import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { AuthService } from '../services/auth.service.js';

if (AuthGuard.requireSession()) {
  new ThemeManager().init();
  new NavbarComponent(document.querySelector('[data-navbar]'), {
    onLogout: () => {
      new AuthService(apiClient).logout();
      globalThis.location.assign('/index.html');
    }
  }).render();
}
