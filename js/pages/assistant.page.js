import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { RatingStarsComponent } from '../components/ratingStars.component.js';
import { ToastComponent } from '../components/toast.component.js';
import { AuthService } from '../services/auth.service.js';
import { IncidentService } from '../services/incident.service.js';
import { AiAssistantService } from '../services/aiAssistant.service.js';
import { authStore } from '../store/auth.store.js';

const TI_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);

class AssistantPage extends BasePage {
  #incidentsService;
  #aiService;
  #toast;
  #incidentsById;
  #selectedIncidentId;

  constructor() {
    super();
    this.#incidentsService = new IncidentService(apiClient);
    this.#aiService = new AiAssistantService(apiClient);
    this.#toast = new ToastComponent();
    this.#incidentsById = new Map();
    this.#selectedIncidentId = '';
  }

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

    const isTiUser = !roleCode || TI_ROLES.has(roleCode);
    const restrictedPanel = this.root.querySelector('[data-assistant-restricted]');
    const workspacePanel = this.root.querySelector('[data-assistant-workspace]');
    const historyPanel = this.root.querySelector('[data-assistant-history-section]');

    if (!isTiUser) {
      if (restrictedPanel) restrictedPanel.hidden = false;
      if (workspacePanel) workspacePanel.hidden = true;
      if (historyPanel) historyPanel.hidden = true;
      return;
    }

    if (restrictedPanel) restrictedPanel.hidden = true;
    if (workspacePanel) workspacePanel.hidden = false;
    if (historyPanel) historyPanel.hidden = false;

    const select = this.root.querySelector('#assistant-incident');
    select?.addEventListener('change', () => this.#handleIncidentSelection(select.value));

    this.root.querySelector('#assistant-form')?.addEventListener('submit', (event) => this.#handleSubmit(event));
    this.#initialize();
  }

  async #initialize() {
    const params = new URLSearchParams(globalThis.location?.search ?? '');
    const requestedIncidentId = params.get('incidentId')?.trim() ?? '';
    const select = this.root.querySelector('#assistant-incident');
    const errorNode = this.root.querySelector('[data-assistant-error]');

    try {
      const incidents = await this.#incidentsService.getIncidents({ limit: 50 });
      this.#incidentsById.clear();
      for (const item of incidents) {
        if (item?.id) {
          this.#incidentsById.set(String(item.id), item);
        }
      }

      this.#fillIncidentSelect(select, incidents, requestedIncidentId);
      const initialId = requestedIncidentId || (incidents[0]?.id ? String(incidents[0].id) : '');
      if (initialId) {
        select.value = initialId;
        await this.#handleIncidentSelection(initialId);
      } else {
        DomSanitizer.setText(
          this.root.querySelector('[data-assistant-history]'),
          'No hay incidentes disponibles para consultar.'
        );
      }
    } catch (cause) {
      DomSanitizer.setText(errorNode, cause?.message || 'No se pudieron cargar los incidentes.');
    }
  }

  #fillIncidentSelect(select, incidents, requestedId) {
    const options = [];
    if (!incidents.length) {
      options.push(new Option('Sin incidentes disponibles', ''));
      select.replaceChildren(...options);
      return;
    }
    const placeholder = new Option('Selecciona un incidente', '');
    options.push(placeholder);

    for (const item of incidents) {
      const opt = document.createElement('option');
      opt.value = String(item.id ?? '');
      const statusText = item.status?.name ?? item.statusName ?? '';
      const label = `#${item.id} — ${item.title || 'Sin título'}${statusText ? ` (${statusText})` : ''}`;
      DomSanitizer.setText(opt, label);
      options.push(opt);
    }

    if (requestedId && !this.#incidentsById.has(requestedId)) {
      const extra = document.createElement('option');
      extra.value = requestedId;
      DomSanitizer.setText(extra, `Incidente #${requestedId}`);
      options.push(extra);
    }
    select.replaceChildren(...options);
  }

  async #handleIncidentSelection(incidentId) {
    this.#selectedIncidentId = String(incidentId ?? '').trim();
    const titleInput = this.root.querySelector('#assistant-title');
    const descriptionInput = this.root.querySelector('#assistant-description');
    const latestSection = this.root.querySelector('[data-assistant-latest-section]');
    if (latestSection) {
      latestSection.hidden = true;
    }

    const incident = this.#incidentsById.get(this.#selectedIncidentId);
    if (incident) {
      titleInput.value = incident.title ?? '';
      descriptionInput.value = incident.description ?? '';
    }

    if (this.#selectedIncidentId) {
      await this.#loadHistory(this.#selectedIncidentId);
    } else {
      DomSanitizer.setText(this.root.querySelector('[data-history-count]'), '');
      DomSanitizer.setText(
        this.root.querySelector('[data-assistant-history]'),
        'Selecciona un incidente para ver su historial de consultas RAG.'
      );
    }
  }

  async #handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const errorNode = this.root.querySelector('[data-assistant-error]');
    const submitButton = this.root.querySelector('[data-assistant-submit]');
    const latestSection = this.root.querySelector('[data-assistant-latest-section]');
    const latestRoot = this.root.querySelector('[data-assistant-latest]');
    DomSanitizer.setText(errorNode, '');

    const incidentId = form.elements.incidentId.value;
    const title = form.elements.title.value;
    const description = form.elements.description.value;
    const incident = this.#incidentsById.get(String(incidentId));
    const categoryCode = incident?.category?.code ?? incident?.categoryCode ?? undefined;

    submitButton.disabled = true;
    DomSanitizer.setText(submitButton, 'Consultando base de conocimiento…');

    try {
      const response = await this.#aiService.requestAssistance(incidentId, {
        title,
        description,
        categoryCode
      });
      if (latestSection && latestRoot) {
        latestSection.hidden = false;
        latestRoot.replaceChildren(this.#buildResponseCard(response, { isLatest: true }));
      }
      this.#toast.show(
        response.status === 'NO_RESULTS'
          ? 'Consulta completada sin artículos coincidentes en la base de conocimiento.'
          : 'Sugerencia generada por el Asistente IA.'
      );
      await this.#loadHistory(incidentId);
    } catch (cause) {
      DomSanitizer.setText(
        errorNode,
        cause?.message || 'El servicio de asistencia IA no está disponible en este momento.'
      );
    } finally {
      submitButton.disabled = false;
      DomSanitizer.setText(submitButton, 'Consultar Asistente IA');
    }
  }

  async #loadHistory(incidentId) {
    const historyNode = this.root.querySelector('[data-assistant-history]');
    const errorNode = this.root.querySelector('[data-history-error]');
    const countNode = this.root.querySelector('[data-history-count]');
    DomSanitizer.setText(errorNode, '');
    DomSanitizer.setText(historyNode, 'Cargando historial de consultas…');

    try {
      const assists = await this.#aiService.getIncidentAssists(incidentId);
      DomSanitizer.setText(
        countNode,
        `${assists.length} ${assists.length === 1 ? 'consulta registrada' : 'consultas registradas'}`
      );
      if (!assists.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        DomSanitizer.setText(empty, 'Este incidente aún no tiene consultas al Asistente IA.');
        historyNode.replaceChildren(empty);
        return;
      }
      const fragment = document.createDocumentFragment();
      for (const item of assists) {
        fragment.append(this.#buildResponseCard(item));
      }
      historyNode.replaceChildren(fragment);
    } catch (cause) {
      DomSanitizer.setText(errorNode, cause?.message || 'No se pudo cargar el historial del incidente.');
      DomSanitizer.setText(historyNode, '');
    }
  }

  #buildResponseCard(item, { isLatest = false } = {}) {
    const card = document.createElement('article');
    card.className = isLatest ? 'assistant-response assistant-response--latest' : 'assistant-response';

    const header = document.createElement('div');
    header.className = 'knowledge-card__heading';
    const metaTitle = document.createElement('div');
    const title = document.createElement('h3');
    DomSanitizer.setText(title, item.queryId ? `Consulta #${item.queryId}` : 'Resultado RAG');
    const meta = document.createElement('p');
    meta.className = 'incident-card__meta';
    const parts = [
      `Modelo: ${item.modelUsed}`,
      `Umbral: ${Math.round(item.appliedThreshold * 100)}%`,
      item.createdAt ? this.#formatDateTime(item.createdAt) : ''
    ].filter(Boolean);
    DomSanitizer.setText(meta, parts.join(' · '));
    metaTitle.append(title, meta);

    const statusBadge = document.createElement('span');
    statusBadge.className = item.status === 'ANSWERED' ? 'badge badge--ok' : 'badge badge--warn';
    DomSanitizer.setText(statusBadge, item.status === 'ANSWERED' ? 'ANSWERED' : 'NO_RESULTS');
    header.append(metaTitle, statusBadge);
    card.append(header);

    if (item.question) {
      const questionBox = document.createElement('p');
      questionBox.className = 'assistant-question';
      const label = document.createElement('strong');
      DomSanitizer.setText(label, 'Consulta enviada: ');
      const text = document.createElement('span');
      DomSanitizer.setText(text, item.question);
      questionBox.append(label, text);
      card.append(questionBox);
    }

    if (item.status === 'NO_RESULTS') {
      const notice = document.createElement('div');
      notice.className = 'assistant-empty-notice';
      const message = document.createElement('p');
      DomSanitizer.setText(
        message,
        item.suggestedSolution || 'No se encontraron artículos verificados con suficiente similitud para este caso.'
      );
      notice.append(message);
      card.append(notice);
    } else {
      const solutionBlock = document.createElement('div');
      solutionBlock.className = 'assistant-solution';
      const solHeading = document.createElement('h4');
      DomSanitizer.setText(solHeading, 'Solución sugerida');
      const solBody = document.createElement('p');
      DomSanitizer.setText(solBody, item.suggestedSolution || 'Sin resumen disponible.');
      solutionBlock.append(solHeading, solBody);
      card.append(solutionBlock);

      if (item.recommendedSteps.length) {
        const stepsHeading = document.createElement('h4');
        DomSanitizer.setText(stepsHeading, 'Pasos recomendados');
        const list = document.createElement('ol');
        list.className = 'assistant-steps';
        for (const step of item.recommendedSteps) {
          const li = document.createElement('li');
          DomSanitizer.setText(li, step);
          list.append(li);
        }
        card.append(stepsHeading, list);
      }

      if (item.sources.length) {
        const sourcesHeading = document.createElement('h4');
        DomSanitizer.setText(sourcesHeading, 'Fuentes verificadas citadas');
        const sourceList = document.createElement('ul');
        sourceList.className = 'source-list';
        for (const source of item.sources) {
          const li = document.createElement('li');
          li.className = 'source-item';
          const sourceTitle = document.createElement('strong');
          DomSanitizer.setText(sourceTitle, source.title || `Artículo #${source.articleId ?? ''}`);
          const sourceMeta = document.createElement('span');
          sourceMeta.className = 'muted';
          const similarityPct = `${Math.round(source.similarityScore * 100)}% similitud`;
          const catText = source.categoryName || source.categoryCode;
          DomSanitizer.setText(sourceMeta, [catText, similarityPct].filter(Boolean).join(' · '));
          li.append(sourceTitle, sourceMeta);
          sourceList.append(li);
        }
        card.append(sourcesHeading, sourceList);
      }
    }

    if (item.responseId) {
      const ratingRoot = document.createElement('div');
      new RatingStarsComponent(ratingRoot, {
        responseId: item.responseId,
        existingRating: item.rating,
        onSubmit: async ({ responseId, score, comment }) => {
          const saved = await this.#aiService.submitRating(responseId, { score, comment });
          this.#toast.show('Calificación registrada correctamente.');
          if (this.#selectedIncidentId) {
            globalThis.setTimeout(() => this.#loadHistory(this.#selectedIncidentId), 0);
          }
          return saved;
        }
      }).render();
      card.append(ratingRoot);
    }

    return card;
  }

  #formatDateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }
}

new AssistantPage().mount();
