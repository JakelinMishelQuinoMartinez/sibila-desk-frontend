import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { ToastComponent } from '../components/toast.component.js';
import { CatalogService } from '../services/catalog.service.js';
import { IncidentService } from '../services/incident.service.js';
import { AuthService } from '../services/auth.service.js';
import { IncidentResponseDto } from '../dtos/incident.dto.js';
import { authStore } from '../store/auth.store.js';

const TI_ROLES = new Set(['SUPPORT_TECH', 'SUPPORT_LEAD', 'ADMIN']);
const listFrom = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  return Array.isArray(payload?.data) ? payload.data : [];
};
const idOf = (item) => item.id
  ?? item.categoryId
  ?? item.category_id
  ?? item.priorityId
  ?? item.priority_id
  ?? item.statusId
  ?? item.status_id;
const labelOf = (item) => item.name
  ?? item.categoryName
  ?? item.category_name
  ?? item.priorityName
  ?? item.priority_name
  ?? item.statusName
  ?? item.status_name
  ?? item.label
  ?? item.code
  ?? String(idOf(item) ?? '');

class IncidentsPage extends BasePage {
  constructor() {
    super();
    this.incidents = new IncidentService(apiClient);
    this.catalogs = new CatalogService(apiClient);
    this.toast = new ToastComponent();
    this.catalogData = { categories: [], priorities: [], statuses: [] };
    this.canUpdateStatus = false;
  }

  mount() {
    if (!AuthGuard.requireSession()) return;
    new NavbarComponent(this.root.querySelector('[data-navbar]'), {
      roleCode: authStore.roleCode,
      onLogout: () => {
        new AuthService(apiClient).logout();
        globalThis.location.assign('/index.html');
      }
    }).render();
    new ThemeManager().init();
    this.canUpdateStatus = authStore.hasAnyRole(TI_ROLES);
    this.#prefillFromQuery();
    this.root.querySelector('#incident-form').addEventListener('submit', (event) => this.#create(event));
    this.root.querySelector('#incident-filters').addEventListener('submit', (event) => this.#filter(event));
    this.root.querySelector('#incident-filters').addEventListener('reset', () => {
      globalThis.setTimeout(() => this.#loadIncidents(), 0);
    });
    this.#initialize();
  }

  #prefillFromQuery() {
    const params = new URLSearchParams(globalThis.location?.search ?? '');
    const title = params.get('title')?.trim();
    const description = params.get('description')?.trim();
    const form = this.root.querySelector('#incident-form');
    if (!form || (!title && !description)) {
      return;
    }
    if (title && form.elements.title) {
      form.elements.title.value = title;
    }
    if (description && form.elements.description) {
      form.elements.description.value = description;
    }
    this.toast.show('Datos del error precargados desde el Chat de Sibila.');
  }

  async #initialize() {
    const error = this.root.querySelector('[data-list-error]');
    try {
      const [categories, priorities, statuses] = await Promise.all([
        this.catalogs.getCategories(), this.catalogs.getPriorities(), this.catalogs.getStatuses()
      ]);
      this.catalogData = {
        categories: listFrom(categories, 'categories'),
        priorities: listFrom(priorities, 'priorityLevels'),
        statuses: listFrom(statuses, 'incidentStatuses')
      };
      this.#fillSelect(
        this.root.querySelector('#incident-category'),
        this.catalogData.categories,
        'Selecciona una categoría'
      );
      this.#fillSelect(
        this.root.querySelector('#incident-priority'),
        this.catalogData.priorities,
        'Selecciona una prioridad'
      );
      this.#fillSelect(
        this.root.querySelector('#incident-filters [name="categoryId"]'),
        this.catalogData.categories,
        'Todas'
      );
      this.#fillSelect(
        this.root.querySelector('#incident-filters [name="priorityId"]'),
        this.catalogData.priorities,
        'Todas'
      );
      this.#fillSelect(
        this.root.querySelector('#incident-filters [name="statusId"]'),
        this.catalogData.statuses,
        'Todos'
      );
      await this.#loadIncidents();
    } catch (cause) {
      DomSanitizer.setText(error, cause.message || 'No se pudieron cargar los catálogos.');
      this.#renderIncidents([]);
    }
  }

  #fillSelect(select, options, placeholder) {
    const first = document.createElement('option');
    first.value = '';
    DomSanitizer.setText(first, placeholder);
    const items = options.map((item) => {
      const option = document.createElement('option');
      option.value = String(idOf(item) ?? '');
      DomSanitizer.setText(option, labelOf(item));
      return option;
    });
    select.replaceChildren(first, ...items);
  }

  async #loadIncidents(filters = {}) {
    const message = this.root.querySelector('[data-list-error]');
    DomSanitizer.setText(message, '');
    const list = this.root.querySelector('[data-incident-list]');
    DomSanitizer.setText(list, 'Cargando incidentes…');
    try {
      this.#renderIncidents(await this.incidents.getIncidents(filters));
    } catch (cause) {
      DomSanitizer.setText(message, cause.message || 'No se pudieron cargar los incidentes.');
      this.#renderIncidents([]);
    }
  }

  #filter(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const startDate = form.elements.startDate.value;
    const endDate = form.elements.endDate.value;
    if (startDate && endDate && startDate > endDate) {
      DomSanitizer.setText(
        this.root.querySelector('[data-list-error]'),
        'La fecha inicial debe ser anterior a la fecha final.'
      );
      return;
    }
    this.#loadIncidents(Object.fromEntries(new FormData(form).entries()));
  }

  async #create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('[type="submit"]');
    const error = this.root.querySelector('[data-create-error]');
    DomSanitizer.setText(error, '');
    button.disabled = true;
    try {
      await this.incidents.createIncident(Object.fromEntries(new FormData(form).entries()));
      form.reset();
      this.toast.show('Incidente registrado correctamente.');
      const filters = this.root.querySelector('#incident-filters');
      await this.#loadIncidents(Object.fromEntries(new FormData(filters).entries()));
    } catch (cause) {
      DomSanitizer.setText(error, cause.message || 'No se pudo registrar el incidente.');
    } finally {
      button.disabled = false;
    }
  }

  #renderIncidents(rows) {
    const list = this.root.querySelector('[data-incident-list]');
    const count = this.root.querySelector('[data-result-count]');
    const incidents = rows.map((row) => new IncidentResponseDto(row));
    DomSanitizer.setText(count, `${incidents.length} ${incidents.length === 1 ? 'incidente' : 'incidentes'}`);
    if (!incidents.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      DomSanitizer.setText(empty, 'No hay incidentes que coincidan con estos filtros.');
      list.replaceChildren(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const incident of incidents) fragment.append(this.#incidentCard(incident));
    list.replaceChildren(fragment);
  }

  #incidentCard(incident) {
    const card = document.createElement('article');
    card.className = 'incident-card';
    const header = document.createElement('div');
    header.className = 'incident-card__heading';
    const title = document.createElement('h3');
    DomSanitizer.setText(title, incident.title || `Incidente #${incident.id ?? ''}`);
    const status = document.createElement('span');
    status.className = 'incident-status';
    DomSanitizer.setText(status, incident.status || 'Sin estado');
    header.append(title, status);
    const description = document.createElement('p');
    description.className = 'incident-card__description';
    DomSanitizer.setText(description, incident.description);
    const metadata = document.createElement('p');
    metadata.className = 'incident-card__meta';
    const details = [
      incident.category,
      incident.priority,
      this.#formatDate(incident.createdAt)
    ].filter(Boolean);
    DomSanitizer.setText(metadata, details.join(' · '));
    card.append(header, description, metadata);

    if (this.canUpdateStatus && incident.id) {
      const actions = document.createElement('div');
      actions.className = 'incident-card__actions';
      if (this.catalogData.statuses.length) {
        const label = document.createElement('label');
        label.className = 'incident-status-control';
        DomSanitizer.setText(label, 'Actualizar estado');
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Actualizar estado del incidente ${incident.id}`);
        this.#fillSelect(select, this.catalogData.statuses, 'Selecciona un estado');
        select.value = String(incident.statusId ?? '');
        select.dataset.previousValue = select.value;
        select.addEventListener('change', () => this.#changeStatus(incident.id, select));
        label.append(select);
        actions.append(label);
      }
      const assistLink = document.createElement('a');
      assistLink.className = 'button button--quiet incident-card__assist-link';
      assistLink.href = `/pages/assistant.html?incidentId=${encodeURIComponent(incident.id)}`;
      DomSanitizer.setText(assistLink, 'Consultar Asistente IA');
      actions.append(assistLink);
      card.append(actions);
    }
    return card;
  }

  #formatDate(value) {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(date);
  }

  async #changeStatus(id, select) {
    const previous = select.dataset.previousValue ?? '';
    const next = select.value;
    if (!next || next === previous) {
      return;
    }
    select.disabled = true;
    try {
      await this.incidents.updateStatus(id, next);
      select.dataset.previousValue = next;
      this.toast.show('Estado actualizado.');
      const filters = this.root.querySelector('#incident-filters');
      await this.#loadIncidents(Object.fromEntries(new FormData(filters).entries()));
    } catch (cause) {
      select.value = previous;
      this.toast.show(cause.message || 'No se pudo actualizar el estado.', { role: 'alert' });
    } finally {
      select.disabled = false;
    }
  }
}

new IncidentsPage().mount();
