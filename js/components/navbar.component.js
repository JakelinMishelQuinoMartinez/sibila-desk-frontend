import { BaseComponent } from '../core/base.component.js';

export class NavbarComponent extends BaseComponent {
  constructor(root, { onLogout = () => {} } = {}) {
    super(root);
    this.onLogout = onLogout;
  }

  render() {
    this.root.innerHTML = `
      <header class="app-navbar">
        <a class="app-navbar__brand" href="/pages/home.html" aria-label="Sibila Desk, inicio">
          <img
            class="brand-lockup"
            src="/assets/logos/logo-sibila-desk-horizontal-light.png"
            alt="Sibila Desk"
          >
        </a>
        <nav aria-label="Navegación principal">
          <a href="/pages/home.html">Inicio</a>
          <a href="/pages/dashboard.html">Dashboard</a>
          <a href="/pages/incidents.html">Incidentes</a>
          <button class="theme-toggle" type="button" data-theme-toggle>Cambiar tema</button>
          <button class="button button--quiet" type="button" data-logout>
            Cerrar sesión
          </button>
        </nav>
      </header>
    `;
    this.root.querySelector('[data-logout]').addEventListener('click', this.onLogout);
    return this.root;
  }
}
