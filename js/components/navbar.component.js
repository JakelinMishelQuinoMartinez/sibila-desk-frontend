import { BaseComponent } from '../core/base.component.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';

const TI_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);

const NAV_LINKS = [
  { href: '/pages/home.html', label: 'Inicio', tiOnly: false },
  { href: '/pages/dashboard.html', label: 'Dashboard', tiOnly: true },
  { href: '/pages/incidents.html', label: 'Incidentes', tiOnly: false },
  { href: '/pages/knowledge.html', label: 'Conocimiento', tiOnly: false },
  { href: '/pages/assistant.html', label: 'Asistente IA', tiOnly: false }
];

export class NavbarComponent extends BaseComponent {
  #onLogout;
  #currentPath;
  #roleCode;

  constructor(root, {
    onLogout = () => {},
    currentPath = globalThis.location?.pathname ?? '',
    roleCode = ''
  } = {}) {
    super(root);
    this.#onLogout = onLogout;
    this.#currentPath = String(currentPath);
    this.#roleCode = String(roleCode ?? '').toUpperCase();
  }

  render() {
    const header = document.createElement('header');
    header.className = 'app-navbar';

    const brand = document.createElement('a');
    brand.className = 'app-navbar__brand';
    brand.href = '/pages/home.html';
    brand.setAttribute('aria-label', 'Sibila Desk, inicio');

    const logo = document.createElement('img');
    logo.className = 'brand-lockup';
    logo.src = '/assets/logos/logo-sibila-desk-horizontal-light.png';
    logo.alt = 'Sibila Desk';
    brand.append(logo);

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Navegación principal');

    const showTiLinks = !this.#roleCode || TI_ROLES.has(this.#roleCode);
    for (const item of NAV_LINKS) {
      if (item.tiOnly && !showTiLinks) {
        continue;
      }
      const link = document.createElement('a');
      link.href = item.href;
      DomSanitizer.setText(link, item.label);
      if (this.#currentPath === item.href) {
        link.setAttribute('aria-current', 'page');
      }
      nav.append(link);
    }

    const themeButton = document.createElement('button');
    themeButton.className = 'theme-toggle';
    themeButton.type = 'button';
    themeButton.setAttribute('data-theme-toggle', '');
    DomSanitizer.setText(themeButton, 'Cambiar tema');

    const logoutButton = document.createElement('button');
    logoutButton.className = 'button button--quiet';
    logoutButton.type = 'button';
    logoutButton.setAttribute('data-logout', '');
    DomSanitizer.setText(logoutButton, 'Cerrar sesión');
    logoutButton.addEventListener('click', this.#onLogout);

    nav.append(themeButton, logoutButton);
    header.append(brand, nav);
    this.root.replaceChildren(header);
    return this.root;
  }
}
