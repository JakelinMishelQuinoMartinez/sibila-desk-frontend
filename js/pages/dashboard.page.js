import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { AuthService } from '../services/auth.service.js';
import { AnalyticsService } from '../services/analytics.service.js';
import { CatalogService } from '../services/catalog.service.js';
import { AnalyticsDto } from '../dtos/analytics.dto.js';
import { authStore } from '../store/auth.store.js';
import { LineChart } from '../strategies/lineChart.js';
import { BarChart } from '../strategies/barChart.js';
import { DonutChart } from '../strategies/donutChart.js';

const TI_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);
const listFrom = (payload, key) => Array.isArray(payload) ? payload
  : payload?.[key] ?? payload?.data?.[key] ?? (Array.isArray(payload?.data) ? payload.data : []);
const optionId = (item) => item.id ?? item.categoryId ?? item.category_id ?? item.priorityId ?? item.priority_id;
const optionName = (item) => item.name ?? item.label ?? item.code ?? String(optionId(item) ?? '');

class DashboardPage extends BasePage {
  constructor() {
    super();
    this.analytics = new AnalyticsService(apiClient);
    this.catalogs = new CatalogService(apiClient);
  }

  mount() {
    if (!AuthGuard.requireSession()) return;
    const roleCode = authStore.roleCode;
    new NavbarComponent(this.root.querySelector('[data-navbar]'), {
      roleCode,
      onLogout: () => {
        new AuthService(apiClient).logout();
        globalThis.location.assign('/index.html');
      }
    }).render();
    new ThemeManager().init();

    const filterForm = this.root.querySelector('#dashboard-filters');
    if (roleCode && !TI_ROLES.has(roleCode)) {
      if (filterForm) {
        filterForm.hidden = true;
      }
      DomSanitizer.setText(
        this.root.querySelector('[data-dashboard-error]'),
        'El dashboard analítico está disponible únicamente para el equipo de soporte TI.'
      );
      DomSanitizer.setText(this.root.querySelector('[data-updated]'), 'Acceso restringido');
      return;
    }

    filterForm.addEventListener('submit', (event) => this.#filter(event));
    filterForm.addEventListener('reset', () => {
      globalThis.setTimeout(() => this.#load(), 0);
    });
    this.#initialize();
  }

  async #initialize() {
    try {
      const [categories, priorities] = await Promise.all([
        this.catalogs.getCategories(), this.catalogs.getPriorities()
      ]);
      this.#fillSelect('categoryId', listFrom(categories, 'categories'));
      this.#fillSelect('priorityId', listFrom(priorities, 'priorityLevels'));
    } catch (cause) {
      DomSanitizer.setText(
        this.root.querySelector('[data-catalog-error]'),
        cause?.message || 'No se pudieron cargar los catálogos; los filtros pueden estar incompletos.'
      );
    }
    await this.#load();
  }

  #fillSelect(name, items) {
    const select = this.root.querySelector(`[name="${name}"]`);
    const options = items.map((item) => {
      const option = document.createElement('option');
      option.value = String(optionId(item) ?? '');
      DomSanitizer.setText(option, optionName(item));
      return option;
    });
    select.replaceChildren(new Option('Todas', ''), ...options);
  }

  #filter(event) {
    event.preventDefault();
    const filters = this.root.querySelector('#dashboard-filters');
    if (filters.elements.startDate.value && filters.elements.endDate.value &&
      filters.elements.startDate.value > filters.elements.endDate.value) {
      DomSanitizer.setText(this.root.querySelector('[data-dashboard-error]'),
        'La fecha inicial debe ser anterior a la fecha final.');
      return;
    }
    this.#load();
  }

  async #load() {
    const form = this.root.querySelector('#dashboard-filters');
    const button = form.querySelector('[type="submit"]');
    const error = this.root.querySelector('[data-dashboard-error]');
    DomSanitizer.setText(error, '');
    button.disabled = true;
    DomSanitizer.setText(this.root.querySelector('[data-updated]'), 'Actualizando…');
    const filters = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await this.analytics.getDashboard(filters);
      const dto = new AnalyticsDto(result.summary, result.trend);
      this.#renderMetrics(dto.metrics);
      const series = dto.series;
      new LineChart(this.root.querySelector('[data-chart="trend"]'), { title: 'Tendencia de incidentes' }).render(series.trend);
      new BarChart(this.root.querySelector('[data-chart="category"]'), { title: 'Incidentes por categoría' }).render(series.categories);
      new DonutChart(this.root.querySelector('[data-chart="priority"]'), { title: 'Distribución por prioridad' }).render(series.priorities);
      new BarChart(this.root.querySelector('[data-chart="resolution"]'), { title: 'Tiempo de resolución por categoría' }).render(series.resolutionByCategory);
      DomSanitizer.setText(this.root.querySelector('[data-updated]'),
        `Actualizado ${new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date())}`);
    } catch (cause) {
      this.#showError(cause);
    } finally {
      button.disabled = false;
    }
  }

  #renderMetrics(metrics) {
    const container = this.root.querySelector('[data-kpis]');
    const fragment = document.createDocumentFragment();
    for (const metric of metrics) {
      const card = document.createElement('article');
      card.className = 'kpi-card';
      const title = document.createElement('h2');
      DomSanitizer.setText(title, metric.label);
      const value = document.createElement('p');
      const raw = metric.value;
      const numeric = typeof raw === 'number' || (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw)));
      const formatted = numeric
        ? new Intl.NumberFormat('es', { maximumFractionDigits: 2 }).format(Number(raw))
        : String(raw ?? '—');
      const display = `${formatted}${metric.suffix ?? ''}`;
      DomSanitizer.setText(value, display);
      card.append(title, value);
      fragment.append(card);
    }
    container.replaceChildren(fragment);
  }

  #showError(error) {
    DomSanitizer.setText(this.root.querySelector('[data-dashboard-error]'),
      error?.message || 'No se pudieron cargar los datos analíticos.');
    DomSanitizer.setText(this.root.querySelector('[data-updated]'), 'Datos no disponibles');
  }
}

new DashboardPage().mount();
