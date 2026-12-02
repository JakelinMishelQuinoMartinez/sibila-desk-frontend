import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { ChatCommandParser } from '../core/chatCommand.parser.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';
import {
  SIBILA_COMMANDS,
  SIBILA_IDENTITY,
  SIBILA_RAG_PARAMETERS,
  SIBILA_SYSTEM_PROMPT
} from '../core/sibilaPrompt.config.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { RatingStarsComponent } from '../components/ratingStars.component.js';
import { TechSheetComponent } from '../components/techSheet.component.js';
import { ToastComponent } from '../components/toast.component.js';
import { AiAssistantService } from '../services/aiAssistant.service.js';
import { ArticleService } from '../services/article.service.js';
import { AuthService } from '../services/auth.service.js';
import { IncidentService } from '../services/incident.service.js';
import { authStore } from '../store/auth.store.js';

const TI_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);

class AssistantPage extends BasePage {
  #incidentsService;
  #aiService;
  #articleService;
  #toast;
  #isTiUser;
  #isSending;
  #incidentsById;
  #selectedIncidentId;
  #lastArticleId;
  #lastSources;
  #activeSheetArticle;

  constructor() {
    super();
    this.#incidentsService = new IncidentService(apiClient);
    this.#aiService = new AiAssistantService(apiClient);
    this.#articleService = new ArticleService(apiClient);
    this.#toast = new ToastComponent();
    this.#isTiUser = false;
    this.#isSending = false;
    this.#incidentsById = new Map();
    this.#selectedIncidentId = '';
    this.#lastArticleId = null;
    this.#lastSources = [];
    this.#activeSheetArticle = null;
  }

  mount() {
    if (!AuthGuard.requireSession()) {
      return;
    }

    const roleCode = authStore.roleCode;
    this.#isTiUser = !roleCode || TI_ROLES.has(roleCode);

    new NavbarComponent(this.root.querySelector('[data-navbar]'), {
      roleCode,
      onLogout: () => {
        new AuthService(apiClient).logout();
        globalThis.location.assign('/index.html');
      }
    }).render();
    new ThemeManager().init();

    this.#configureMode();
    this.#bindModals();
    this.#bindToolbarAndComposer();
    this.#renderGreeting();

    if (this.#isTiUser) {
      this.#loadIncidents();
    }
  }

  #configureMode() {
    const modeLabel = this.root.querySelector('[data-chat-mode]');
    const incidentPicker = this.root.querySelector('[data-incident-picker]');
    const historyBtn = this.root.querySelector('[data-load-history]');

    if (this.#isTiUser) {
      DomSanitizer.setText(
        modeLabel,
        'Modo soporte TI · RAG Gemini 2.5 Flash + Qdrant Cloud (umbral verificado)'
      );
      if (incidentPicker) incidentPicker.hidden = false;
      if (historyBtn) historyBtn.hidden = false;
    } else {
      DomSanitizer.setText(
        modeLabel,
        'Modo consulta · Búsqueda directa en base de conocimiento verificada'
      );
      if (incidentPicker) incidentPicker.hidden = true;
      if (historyBtn) historyBtn.hidden = true;
    }
  }

  #bindModals() {
    this.root.querySelectorAll('[data-close-modal]').forEach((button) => {
      button.addEventListener('click', () => {
        const dialogId = button.getAttribute('data-close-modal');
        this.root.getElementById(dialogId)?.close();
      });
    });

    this.root.querySelector('[data-insert-sheet]')?.addEventListener('click', () => {
      if (!this.#activeSheetArticle) {
        return;
      }
      this.root.getElementById('tech-sheet-modal')?.close();
      this.#appendTechSheetBubble(this.#activeSheetArticle);
    });

    this.#populatePromptModal();
    this.#populateHelpModal();
  }

  #populatePromptModal() {
    const paramsRoot = this.root.querySelector('[data-prompt-params]');
    const promptPre = this.root.querySelector('[data-prompt-text]');
    if (paramsRoot) {
      const list = document.createElement('ul');
      list.className = 'prompt-params__list';
      const rows = [
        ['Modelo generativo', SIBILA_RAG_PARAMETERS.generativeModel],
        ['Embeddings', SIBILA_RAG_PARAMETERS.embeddingModel],
        ['Temperatura', SIBILA_RAG_PARAMETERS.temperature],
        ['Vector store', SIBILA_RAG_PARAMETERS.vectorStore],
        ['Umbral de similitud', SIBILA_RAG_PARAMETERS.defaultThreshold],
        ['Contrato de salida', SIBILA_RAG_PARAMETERS.responseFormat]
      ];
      for (const [label, value] of rows) {
        const li = document.createElement('li');
        const strong = document.createElement('strong');
        DomSanitizer.setText(strong, `${label}: `);
        const span = document.createElement('span');
        DomSanitizer.setText(span, value);
        li.append(strong, span);
        list.append(li);
      }
      paramsRoot.replaceChildren(list);
    }
    if (promptPre) {
      DomSanitizer.setText(promptPre, SIBILA_SYSTEM_PROMPT);
    }
  }

  #populateHelpModal() {
    const helpRoot = this.root.querySelector('[data-help-list]');
    if (!helpRoot) {
      return;
    }
    const intro = document.createElement('p');
    intro.className = 'muted';
    DomSanitizer.setText(
      intro,
      'Escribe directamente tu duda técnica o ejecuta cualquiera de los comandos disponibles:'
    );
    const list = document.createElement('ul');
    list.className = 'help-command-list';
    for (const item of SIBILA_COMMANDS) {
      const li = document.createElement('li');
      const code = document.createElement('code');
      DomSanitizer.setText(code, item.command);
      const desc = document.createElement('span');
      DomSanitizer.setText(desc, ` — ${item.description}`);
      li.append(code, desc);
      list.append(li);
    }
    helpRoot.replaceChildren(intro, list);
  }

  #bindToolbarAndComposer() {
    const menu = this.root.querySelector('[data-chat-menu]');
    const closeMenu = () => {
      if (menu) menu.open = false;
    };

    this.root.querySelector('[data-open-prompt]')?.addEventListener('click', () => {
      closeMenu();
      this.root.getElementById('prompt-modal')?.showModal();
    });

    this.root.querySelector('[data-open-help]')?.addEventListener('click', () => {
      closeMenu();
      this.root.getElementById('help-modal')?.showModal();
    });

    this.root.querySelector('[data-load-history]')?.addEventListener('click', () => {
      closeMenu();
      this.#loadIncidentHistoryIntoChat();
    });

    this.root.querySelector('[data-clear-chat]')?.addEventListener('click', () => {
      closeMenu();
      this.#clearConversation();
    });

    const select = this.root.querySelector('#assistant-incident');
    select?.addEventListener('change', () => {
      this.#selectedIncidentId = String(select.value ?? '').trim();
    });

    this.root.querySelectorAll('[data-quick-command]').forEach((button) => {
      button.addEventListener('click', () => {
        const command = button.getAttribute('data-quick-command') ?? '';
        this.#processRawInput(command);
      });
    });

    this.root.querySelectorAll('[data-quick-query]').forEach((button) => {
      button.addEventListener('click', () => {
        const queryText = button.getAttribute('data-quick-query') ?? '';
        const input = this.root.querySelector('#chat-input');
        if (input) {
          input.value = queryText;
          input.focus();
        }
        this.#processRawInput(queryText);
      });
    });

    const composer = this.root.querySelector('#chat-composer');
    const input = this.root.querySelector('#chat-input');

    composer?.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!input) return;
      const raw = input.value;
      input.value = '';
      this.#resizeComposer(input);
      this.#processRawInput(raw);
    });

    input?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        composer?.requestSubmit();
      }
    });

    input?.addEventListener('input', () => this.#resizeComposer(input));
  }

  #resizeComposer(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }

  async #loadIncidents() {
    const select = this.root.querySelector('#assistant-incident');
    if (!select) {
      return;
    }
    const params = new URLSearchParams(globalThis.location?.search ?? '');
    const requestedIncidentId = params.get('incidentId')?.trim() ?? '';

    try {
      const incidents = await this.#incidentsService.getIncidents({ limit: 50 });
      this.#incidentsById.clear();
      for (const item of incidents) {
        if (item?.id) {
          this.#incidentsById.set(String(item.id), item);
        }
      }

      const options = [new Option('Selecciona un incidente…', '')];
      for (const item of incidents) {
        const opt = document.createElement('option');
        opt.value = String(item.id ?? '');
        const statusText = item.status?.name ?? item.statusName ?? '';
        const label = `#${item.id} — ${item.title || 'Sin título'}${statusText ? ` (${statusText})` : ''}`;
        DomSanitizer.setText(opt, label);
        options.push(opt);
      }

      if (requestedIncidentId && !this.#incidentsById.has(requestedIncidentId)) {
        const fallbackOpt = document.createElement('option');
        fallbackOpt.value = requestedIncidentId;
        DomSanitizer.setText(fallbackOpt, `Incidente #${requestedIncidentId}`);
        options.push(fallbackOpt);
      }

      select.replaceChildren(...options);
      const initialId = requestedIncidentId || (incidents[0]?.id ? String(incidents[0].id) : '');
      if (initialId) {
        select.value = initialId;
        this.#selectedIncidentId = initialId;
      }
    } catch (cause) {
      this.#appendErrorBubble(cause?.message || 'No se pudieron cargar los incidentes para asociar consultas.');
    }
  }

  #renderGreeting() {
    const bubble = this.#createMessageContainer('assistant');
    const title = document.createElement('p');
    title.className = 'chat-bubble__lead';
    DomSanitizer.setText(title, SIBILA_IDENTITY.greeting);
    const hint = document.createElement('p');
    hint.className = 'muted chat-bubble__hint';
    DomSanitizer.setText(
      hint,
      'Comandos rápidos: /ficha (ver ficha técnica de la última solución), /buscar <texto>, /prompt y /ayuda.'
    );
    bubble.content.append(title, hint);
    this.#scrollToBottom();
  }

  #clearConversation() {
    const container = this.root.querySelector('#chat-messages');
    if (container) {
      container.replaceChildren();
    }
    this.#lastArticleId = null;
    this.#lastSources = [];
    this.#renderGreeting();
    this.#toast.show('Conversación reiniciada.');
  }

  async #processRawInput(rawText) {
    if (this.#isSending) {
      return;
    }

    const parsed = ChatCommandParser.parse(rawText);
    if (parsed.type === 'empty') {
      return;
    }

    if (parsed.type === 'clear') {
      this.#clearConversation();
      return;
    }

    const trimmed = rawText.trim();
    const hasErrorIntent = ChatCommandParser.hasErrorIntent(trimmed);
    this.#appendUserBubble(trimmed);

    if (parsed.type === 'invalid_command') {
      this.#appendErrorBubble(parsed.message, { hasErrorIntent, rawText: trimmed });
      return;
    }

    if (parsed.type === 'prompt') {
      this.#appendPromptBubble();
      return;
    }

    if (parsed.type === 'help') {
      this.#appendHelpBubble();
      return;
    }

    if (parsed.type === 'sheet') {
      await this.#handleTechSheetCommand({
        articleId: parsed.articleId,
        searchTerm: parsed.searchTerm,
        rawText: trimmed,
        hasErrorIntent
      });
      return;
    }

    if (parsed.type === 'search') {
      await this.#handleDirectSearch(parsed.query, { rawText: trimmed, hasErrorIntent });
      return;
    }

    await this.#handleTechnicalQuestion(parsed.text, { rawText: trimmed, hasErrorIntent });
  }

  async #handleTechnicalQuestion(questionText, { rawText = questionText, hasErrorIntent = false } = {}) {
    if (!this.#isTiUser) {
      await this.#handleDirectSearch(questionText, { rawText, hasErrorIntent });
      return;
    }

    const incidentId = this.#selectedIncidentId || this.root.querySelector('#assistant-incident')?.value;
    if (!incidentId) {
      this.#appendErrorBubble(
        'Selecciona un incidente activo en la barra superior antes de consultar el pipeline RAG.',
        { hasErrorIntent: true, rawText }
      );
      return;
    }

    const incident = this.#incidentsById.get(String(incidentId));
    const title = incident?.title ?? 'Consulta directa en chat Sibila';
    const categoryCode = incident?.category?.code ?? incident?.categoryCode ?? undefined;

    this.#setSendingState(true);
    const pendingBubble = this.#appendLoadingBubble('Consultando base de conocimiento verificada y sintetizando respuesta…');

    try {
      const response = await this.#aiService.requestAssistance(incidentId, {
        title,
        description: questionText,
        categoryCode
      });
      let fallbackArticles = [];
      if (response.status === 'NO_RESULTS') {
        try {
          const lexical = await this.#articleService.searchNaturalLanguage(questionText, { limit: 3 });
          fallbackArticles = lexical.items;
        } catch {
          fallbackArticles = [];
        }
      }
      pendingBubble.remove();
      this.#appendRagResponseBubble(response, { rawText, hasErrorIntent, fallbackArticles });
    } catch (cause) {
      pendingBubble.remove();
      this.#appendErrorBubble(
        cause?.message || 'El servicio de asistencia IA no está disponible en este momento.',
        { hasErrorIntent: true, rawText }
      );
    } finally {
      this.#setSendingState(false);
      this.root.querySelector('#chat-input')?.focus();
    }
  }

  async #handleDirectSearch(searchText, { rawText = searchText, hasErrorIntent = false } = {}) {
    this.#setSendingState(true);
    const pendingBubble = this.#appendLoadingBubble(`Buscando "${searchText}" en la base de conocimiento verificada…`);

    try {
      const result = await this.#articleService.searchNaturalLanguage(searchText, { limit: 5 });
      pendingBubble.remove();
      this.#appendSearchResultsBubble(searchText, result.items, { rawText, hasErrorIntent });
    } catch (cause) {
      pendingBubble.remove();
      this.#appendErrorBubble(
        cause?.message || 'No se pudo consultar la base de conocimiento.',
        { hasErrorIntent: true, rawText }
      );
    } finally {
      this.#setSendingState(false);
      this.root.querySelector('#chat-input')?.focus();
    }
  }

  async #handleTechSheetCommand({
    articleId = null,
    searchTerm = '',
    rawText = '',
    hasErrorIntent = false
  } = {}) {
    if (articleId) {
      this.#setSendingState(true);
      const pendingBubble = this.#appendLoadingBubble(`Cargando ficha técnica del artículo #${articleId}…`);
      try {
        const article = await this.#articleService.getArticleById(articleId);
        pendingBubble.remove();
        this.#lastArticleId = article.id ?? articleId;
        this.#appendTechSheetBubble(article, { hasErrorIntent, rawText });
      } catch (cause) {
        pendingBubble.remove();
        this.#appendErrorBubble(
          cause?.message || `No se pudo obtener la ficha técnica #${articleId}.`,
          { hasErrorIntent: true, rawText }
        );
      } finally {
        this.#setSendingState(false);
        this.root.querySelector('#chat-input')?.focus();
      }
      return;
    }

    if (searchTerm) {
      this.#setSendingState(true);
      const pendingBubble = this.#appendLoadingBubble(`Buscando ficha técnica relacionada con "${searchTerm}"…`);
      try {
        const result = await this.#articleService.searchNaturalLanguage(searchTerm, { limit: 3 });
        pendingBubble.remove();
        if (!result.items.length) {
          this.#appendSearchResultsBubble(searchTerm, [], { hasErrorIntent: true, rawText });
          return;
        }
        this.#lastArticleId = result.items[0].id;
        this.#lastSources = result.items.map((item) => ({ articleId: item.id, title: item.title }));
        this.#appendTechSheetBubble(result.items[0], {
          extraArticles: result.items.slice(1),
          hasErrorIntent,
          rawText
        });
      } catch (cause) {
        pendingBubble.remove();
        this.#appendErrorBubble(
          cause?.message || 'No se pudo consultar la ficha técnica en la base de conocimiento.',
          { hasErrorIntent: true, rawText }
        );
      } finally {
        this.#setSendingState(false);
        this.root.querySelector('#chat-input')?.focus();
      }
      return;
    }

    const targetId = this.#lastArticleId ?? this.#lastSources[0]?.articleId ?? null;
    if (!targetId) {
      this.#appendErrorBubble(
        'Todavía no hay una solución reciente en la conversación. Realiza primero una consulta o escribe /ficha <id> (por ejemplo: /ficha 1).',
        { hasErrorIntent, rawText }
      );
      return;
    }

    this.#setSendingState(true);
    const pendingBubble = this.#appendLoadingBubble(`Cargando ficha técnica del artículo #${targetId}…`);

    try {
      const article = await this.#articleService.getArticleById(targetId);
      pendingBubble.remove();
      this.#lastArticleId = article.id ?? targetId;
      this.#appendTechSheetBubble(article, { hasErrorIntent, rawText });
    } catch (cause) {
      pendingBubble.remove();
      this.#appendErrorBubble(
        cause?.message || `No se pudo obtener la ficha técnica #${targetId}.`,
        { hasErrorIntent: true, rawText }
      );
    } finally {
      this.#setSendingState(false);
      this.root.querySelector('#chat-input')?.focus();
    }
  }

  async #loadIncidentHistoryIntoChat() {
    const incidentId = this.#selectedIncidentId || this.root.querySelector('#assistant-incident')?.value;
    if (!incidentId) {
      this.#appendErrorBubble('Selecciona primero un incidente para cargar su historial.');
      return;
    }

    this.#setSendingState(true);
    const pendingBubble = this.#appendLoadingBubble(`Cargando historial del incidente #${incidentId}…`);
    try {
      const assists = await this.#aiService.getIncidentAssists(incidentId);
      pendingBubble.remove();
      if (!assists.length) {
        this.#appendInfoBubble(`El incidente #${incidentId} aún no tiene consultas registradas.`);
        return;
      }
      this.#appendInfoBubble(`Historial del incidente #${incidentId}: ${assists.length} ${assists.length === 1 ? 'consulta' : 'consultas'} recuperadas.`);
      for (const item of assists) {
        this.#appendRagResponseBubble(item);
      }
    } catch (cause) {
      pendingBubble.remove();
      this.#appendErrorBubble(cause?.message || 'No se pudo cargar el historial del incidente.');
    } finally {
      this.#setSendingState(false);
    }
  }

  async #openTechSheetModal(articleId) {
    try {
      const article = await this.#articleService.getArticleById(articleId);
      this.#activeSheetArticle = article;
      this.#lastArticleId = article.id ?? articleId;
      const root = this.root.querySelector('[data-tech-sheet-root]');
      if (root) {
        new TechSheetComponent(root).render(article);
      }
      this.root.getElementById('tech-sheet-modal')?.showModal();
    } catch (cause) {
      this.#toast.show(cause?.message || 'No se pudo cargar la ficha técnica.', { role: 'alert' });
    }
  }

  #createMessageContainer(role) {
    const container = this.root.querySelector('#chat-messages');
    const wrapper = document.createElement('div');
    wrapper.className = `chat-message chat-message--${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'chat-avatar';
    DomSanitizer.setText(avatar, role === 'user' ? 'Tu' : SIBILA_IDENTITY.avatar);

    const content = document.createElement('div');
    content.className = 'chat-bubble';

    wrapper.append(avatar, content);
    container.append(wrapper);
    this.#scrollToBottom();
    return { wrapper, content };
  }

  #appendUserBubble(text) {
    const { content } = this.#createMessageContainer('user');
    const paragraph = document.createElement('p');
    DomSanitizer.setText(paragraph, text);
    content.append(paragraph);
    this.#scrollToBottom();
  }

  #appendLoadingBubble(text) {
    const { wrapper, content } = this.#createMessageContainer('assistant');
    wrapper.classList.add('chat-message--pending');
    const paragraph = document.createElement('p');
    paragraph.className = 'muted';
    DomSanitizer.setText(paragraph, text);
    content.append(paragraph);
    this.#scrollToBottom();
    return wrapper;
  }

  #appendInfoBubble(text) {
    const { content } = this.#createMessageContainer('assistant');
    const paragraph = document.createElement('p');
    DomSanitizer.setText(paragraph, text);
    content.append(paragraph);
    this.#scrollToBottom();
  }

  #appendErrorBubble(text, { hasErrorIntent = false, rawText = '' } = {}) {
    const { content } = this.#createMessageContainer('assistant');
    content.classList.add('chat-bubble--error');
    const paragraph = document.createElement('p');
    DomSanitizer.setText(paragraph, text);
    content.append(paragraph);
    if (hasErrorIntent) {
      this.#appendIncidentCta(content, rawText);
    }
    this.#scrollToBottom();
  }

  #appendIncidentCta(container, rawText) {
    const box = document.createElement('div');
    box.className = 'chat-incident-box';
    const text = document.createElement('p');
    DomSanitizer.setText(
      text,
      'Si el problema persiste o requiere atención del equipo TI, puedes reportarlo directamente:'
    );

    const cleanRaw = String(rawText ?? '').trim();
    const firstSentence = cleanRaw.split(/[.!?\n]/)[0].trim();
    const title = firstSentence.length > 80
      ? `${firstSentence.slice(0, 77)}...`
      : (firstSentence || 'Reporte de error técnico desde chat Sibila');

    const cta = document.createElement('a');
    cta.className = 'button button--primary chat-incident-cta';
    cta.href = ChatCommandParser.buildIncidentRegistrationUrl({
      title,
      description: cleanRaw
    });
    DomSanitizer.setText(cta, 'Registrar incidente');

    box.append(text, cta);
    container.append(box);
  }

  #appendPromptBubble() {
    const { content } = this.#createMessageContainer('assistant');
    const heading = document.createElement('strong');
    DomSanitizer.setText(heading, 'System Prompt inalterable de Sibila Desk');
    const pre = document.createElement('pre');
    pre.className = 'prompt-preview';
    DomSanitizer.setText(pre, SIBILA_SYSTEM_PROMPT);
    content.append(heading, pre);
    this.#scrollToBottom();
  }

  #appendHelpBubble() {
    const { content } = this.#createMessageContainer('assistant');
    const heading = document.createElement('strong');
    DomSanitizer.setText(heading, 'Comandos disponibles en Sibila');
    const list = document.createElement('ul');
    list.className = 'help-command-list';
    for (const item of SIBILA_COMMANDS) {
      const li = document.createElement('li');
      const code = document.createElement('code');
      DomSanitizer.setText(code, item.command);
      const span = document.createElement('span');
      DomSanitizer.setText(span, ` — ${item.description}`);
      li.append(code, span);
      list.append(li);
    }
    content.append(heading, list);
    this.#scrollToBottom();
  }

  #appendTechSheetBubble(article, { extraArticles = [], hasErrorIntent = false, rawText = '' } = {}) {
    const { content } = this.#createMessageContainer('assistant');
    const sheetHost = document.createElement('div');
    new TechSheetComponent(sheetHost).render(article);

    const footerActions = document.createElement('div');
    footerActions.className = 'knowledge-actions';
    const modalBtn = document.createElement('button');
    modalBtn.type = 'button';
    modalBtn.className = 'button button--quiet';
    DomSanitizer.setText(modalBtn, 'Abrir ficha en ventana');
    modalBtn.addEventListener('click', () => this.#openTechSheetModal(article.id));
    footerActions.append(modalBtn);

    for (const extra of extraArticles) {
      const otherBtn = document.createElement('button');
      otherBtn.type = 'button';
      otherBtn.className = 'button button--quiet';
      DomSanitizer.setText(otherBtn, `Ver ficha #${extra.id}`);
      otherBtn.addEventListener('click', () => this.#openTechSheetModal(extra.id));
      footerActions.append(otherBtn);
    }

    content.append(sheetHost, footerActions);
    if (hasErrorIntent) {
      this.#appendIncidentCta(content, rawText);
    }
    this.#scrollToBottom();
  }

  #appendSearchResultsBubble(searchText, items, { rawText = searchText, hasErrorIntent = false } = {}) {
    const { content } = this.#createMessageContainer('assistant');
    if (!items.length) {
      const notice = document.createElement('div');
      notice.className = 'assistant-empty-notice';
      const p = document.createElement('p');
      DomSanitizer.setText(
        p,
        `No encontré artículos verificados relacionados con "${searchText}". Prueba con otro término o registra el caso en Incidentes.`
      );
      notice.append(p);
      content.append(notice);
      this.#appendIncidentCta(content, rawText);
      this.#scrollToBottom();
      return;
    }

    this.#lastArticleId = items[0].id;
    this.#lastSources = items.map((item) => ({ articleId: item.id, title: item.title }));

    const intro = document.createElement('p');
    DomSanitizer.setText(
      intro,
      `Encontré ${items.length} ${items.length === 1 ? 'solución verificada' : 'soluciones verificadas'} para "${searchText}":`
    );
    content.append(intro);

    const list = document.createElement('ul');
    list.className = 'source-list';
    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'source-item source-item--interactive';

      const info = document.createElement('div');
      const title = document.createElement('strong');
      DomSanitizer.setText(title, `#${item.id} — ${item.title}`);
      const solutionPreview = document.createElement('p');
      solutionPreview.className = 'muted';
      DomSanitizer.setText(solutionPreview, item.solution);
      info.append(title, solutionPreview);

      const sheetBtn = document.createElement('button');
      sheetBtn.type = 'button';
      sheetBtn.className = 'button button--quiet';
      DomSanitizer.setText(sheetBtn, 'Ver ficha técnica');
      sheetBtn.addEventListener('click', () => this.#openTechSheetModal(item.id));

      li.append(info, sheetBtn);
      list.append(li);
    }

    const hint = document.createElement('p');
    hint.className = 'muted chat-bubble__hint';
    DomSanitizer.setText(
      hint,
      `Escribe /ficha para ver el detalle completo del artículo #${items[0].id} o /ficha <id> para cualquier resultado.`
    );

    content.append(list, hint);
    if (hasErrorIntent) {
      this.#appendIncidentCta(content, rawText);
    }
    this.#scrollToBottom();
  }

  #appendRagResponseBubble(item, { rawText = item.question, hasErrorIntent = false, fallbackArticles = [] } = {}) {
    const { content } = this.#createMessageContainer('assistant');

    const header = document.createElement('div');
    header.className = 'knowledge-card__heading';
    const meta = document.createElement('span');
    meta.className = 'incident-card__meta';
    DomSanitizer.setText(
      meta,
      [
        item.queryId ? `Consulta #${item.queryId}` : 'Respuesta RAG',
        `Modelo: ${item.modelUsed}`,
        `Umbral: ${Math.round(item.appliedThreshold * 100)}%`
      ].join(' · ')
    );
    const badge = document.createElement('span');
    badge.className = item.status === 'ANSWERED' ? 'badge badge--ok' : 'badge badge--warn';
    DomSanitizer.setText(badge, item.status);
    header.append(meta, badge);
    content.append(header);

    if (item.status === 'NO_RESULTS') {
      const notice = document.createElement('div');
      notice.className = 'assistant-empty-notice';
      const p = document.createElement('p');
      DomSanitizer.setText(
        p,
        item.suggestedSolution || 'No se encontraron artículos verificados con suficiente similitud en la base de datos.'
      );
      notice.append(p);
      content.append(notice);

      if (fallbackArticles.length) {
        this.#lastArticleId = fallbackArticles[0].id;
        this.#lastSources = fallbackArticles.map((art) => ({ articleId: art.id, title: art.title }));

        const relHeading = document.createElement('h4');
        DomSanitizer.setText(relHeading, 'Artículos verificados relacionados por palabra clave');
        const relList = document.createElement('ul');
        relList.className = 'source-list';
        for (const art of fallbackArticles) {
          const li = document.createElement('li');
          li.className = 'source-item source-item--interactive';
          const info = document.createElement('div');
          const artTitle = document.createElement('strong');
          DomSanitizer.setText(artTitle, `#${art.id} — ${art.title}`);
          const artPreview = document.createElement('p');
          artPreview.className = 'muted';
          DomSanitizer.setText(artPreview, art.solution);
          info.append(artTitle, artPreview);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'button button--quiet';
          DomSanitizer.setText(btn, 'Ver ficha técnica');
          btn.addEventListener('click', () => this.#openTechSheetModal(art.id));
          li.append(info, btn);
          relList.append(li);
        }
        const cmdHint = document.createElement('p');
        cmdHint.className = 'muted chat-bubble__hint';
        DomSanitizer.setText(
          cmdHint,
          `Escribe /ficha para abrir aquí la ficha del artículo #${fallbackArticles[0].id}, o /ficha <id>.`
        );
        content.append(relHeading, relList, cmdHint);
      }

      this.#appendIncidentCta(content, rawText);
    } else {
      const solHeading = document.createElement('h4');
      DomSanitizer.setText(solHeading, 'Solución recomendada');
      const solBody = document.createElement('p');
      DomSanitizer.setText(solBody, item.suggestedSolution);
      content.append(solHeading, solBody);

      if (item.recommendedSteps.length) {
        const stepsHeading = document.createElement('h4');
        DomSanitizer.setText(stepsHeading, 'Pasos para resolverlo');
        const ol = document.createElement('ol');
        ol.className = 'assistant-steps';
        for (const step of item.recommendedSteps) {
          const li = document.createElement('li');
          DomSanitizer.setText(li, step);
          ol.append(li);
        }
        content.append(stepsHeading, ol);
      }

      if (item.sources.length) {
        this.#lastSources = item.sources;
        this.#lastArticleId = item.sources[0]?.articleId ?? this.#lastArticleId;

        const sourcesHeading = document.createElement('h4');
        DomSanitizer.setText(sourcesHeading, 'Artículos encontrados en base de datos');
        const sourceList = document.createElement('ul');
        sourceList.className = 'source-list';

        for (const src of item.sources) {
          const li = document.createElement('li');
          li.className = 'source-item source-item--interactive';

          const info = document.createElement('div');
          const title = document.createElement('strong');
          DomSanitizer.setText(title, src.title || `Artículo #${src.articleId}`);
          const srcMeta = document.createElement('p');
          srcMeta.className = 'muted';
          DomSanitizer.setText(
            srcMeta,
            [
              src.articleId ? `ID #${src.articleId}` : '',
              src.categoryName || src.categoryCode,
              `${Math.round(src.similarityScore * 100)}% similitud`
            ].filter(Boolean).join(' · ')
          );
          info.append(title, srcMeta);

          li.append(info);
          if (src.articleId) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'button button--quiet';
            DomSanitizer.setText(btn, 'Ver ficha técnica');
            btn.addEventListener('click', () => this.#openTechSheetModal(src.articleId));
            li.append(btn);
          }
          sourceList.append(li);
        }
        content.append(sourcesHeading, sourceList);

        if (this.#lastArticleId) {
          const cmdHint = document.createElement('p');
          cmdHint.className = 'muted chat-bubble__hint';
          DomSanitizer.setText(
            cmdHint,
            `Escribe /ficha para ver aquí la ficha técnica completa del artículo #${this.#lastArticleId}, o /ficha <id>.`
          );
          content.append(cmdHint);
        }
      }

      if (hasErrorIntent) {
        this.#appendIncidentCta(content, rawText);
      }
    }

    if (item.responseId) {
      const ratingHost = document.createElement('div');
      new RatingStarsComponent(ratingHost, {
        responseId: item.responseId,
        existingRating: item.rating,
        onSubmit: async ({ responseId, score, comment }) => {
          const saved = await this.#aiService.submitRating(responseId, { score, comment });
          this.#toast.show('Calificación registrada correctamente.');
          return saved;
        }
      }).render();
      content.append(ratingHost);
    }

    this.#scrollToBottom();
  }

  #setSendingState(sending) {
    this.#isSending = sending;
    const sendBtn = this.root.querySelector('#chat-send-btn');
    const input = this.root.querySelector('#chat-input');
    if (sendBtn) {
      sendBtn.disabled = sending;
      DomSanitizer.setText(sendBtn, sending ? 'Procesando…' : 'Enviar');
    }
    if (input) {
      input.disabled = sending;
    }
  }

  #scrollToBottom() {
    const container = this.root.querySelector('#chat-messages');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }
}

new AssistantPage().mount();
