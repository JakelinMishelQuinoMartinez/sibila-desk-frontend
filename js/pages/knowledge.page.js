import { apiClient } from '../clients/api.client.js';
import { AuthGuard } from '../core/auth.guard.js';
import { BasePage } from '../core/base.page.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';
import { ThemeManager } from '../core/theme.manager.js';
import { NavbarComponent } from '../components/navbar.component.js';
import { ToastComponent } from '../components/toast.component.js';
import { AuthService } from '../services/auth.service.js';
import { CatalogService } from '../services/catalog.service.js';
import { ArticleService } from '../services/article.service.js';
import { authStore } from '../store/auth.store.js';

const AUTHOR_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD', 'SUPPORT_TECH']);
const LEAD_ROLES = new Set(['ADMIN', 'SUPPORT_LEAD']);

class KnowledgePage extends BasePage {
  #articles;
  #catalogs;
  #toast;
  #canEdit;
  #canModerate;
  #categories;

  constructor() {
    super();
    this.#articles = new ArticleService(apiClient);
    this.#catalogs = new CatalogService(apiClient);
    this.#toast = new ToastComponent();
    this.#canEdit = false;
    this.#canModerate = false;
    this.#categories = [];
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

    this.#canEdit = authStore.hasAnyRole(AUTHOR_ROLES);
    this.#canModerate = authStore.hasAnyRole(LEAD_ROLES);

    const editorSection = this.root.querySelector('[data-article-editor]');
    if (editorSection) {
      editorSection.hidden = !this.#canEdit;
    }
    const qdrantPanel = this.root.querySelector('[data-qdrant-panel]');
    if (qdrantPanel) {
      qdrantPanel.hidden = !this.#canModerate;
    }

    if (this.#canEdit) {
      this.root.querySelector('#article-form')?.addEventListener('submit', (event) => this.#saveArticle(event));
      this.root.querySelector('[data-cancel-edit]')?.addEventListener('click', () => this.#resetEditor());
    }

    if (this.#canModerate) {
      this.root.querySelector('[data-qdrant-audit]')?.addEventListener('click', () => this.#loadQdrantAudit());
      this.root.querySelector('[data-qdrant-sync]')?.addEventListener('click', () => this.#syncQdrant());
    }

    const filterForm = this.root.querySelector('#knowledge-filters');
    filterForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      this.#loadArticles(this.#readFilterValues());
    });
    filterForm?.addEventListener('reset', () => {
      globalThis.setTimeout(() => this.#loadArticles(), 0);
    });

    this.#initialize();
  }

  async #initialize() {
    try {
      this.#categories = await this.#catalogs.getCategories();
      this.#fillCategorySelect(
        this.root.querySelector('#article-category'),
        this.#categories,
        'Selecciona una categoría'
      );
      this.#fillCategorySelect(
        this.root.querySelector('#knowledge-filters [name="categoryId"]'),
        this.#categories,
        'Todas'
      );
    } catch (cause) {
      DomSanitizer.setText(
        this.root.querySelector('[data-knowledge-error]'),
        cause?.message || 'No se pudieron cargar las categorías.'
      );
    }

    const tasks = [this.#loadArticles()];
    if (this.#canModerate) {
      tasks.push(this.#loadQdrantAudit({ silentError: true }));
    }
    await Promise.all(tasks);
  }

  #fillCategorySelect(select, categories, placeholder) {
    if (!select) {
      return;
    }
    const first = document.createElement('option');
    first.value = '';
    DomSanitizer.setText(first, placeholder);
    const options = categories.map((item) => {
      const option = document.createElement('option');
      option.value = String(item.id ?? '');
      DomSanitizer.setText(option, item.name ?? item.code ?? String(item.id ?? ''));
      return option;
    });
    select.replaceChildren(first, ...options);
  }

  #readFilterValues() {
    const form = this.root.querySelector('#knowledge-filters');
    if (!form) {
      return {};
    }
    return Object.fromEntries(new FormData(form).entries());
  }

  async #loadArticles(filters = {}) {
    const errorNode = this.root.querySelector('[data-knowledge-error]');
    const listNode = this.root.querySelector('[data-knowledge-list]');
    DomSanitizer.setText(errorNode, '');
    DomSanitizer.setText(listNode, 'Cargando artículos…');
    try {
      const result = await this.#articles.getArticles({ ...filters, limit: 50 });
      this.#renderArticles(result.items, result.total);
    } catch (cause) {
      DomSanitizer.setText(errorNode, cause?.message || 'No se pudieron cargar los artículos.');
      this.#renderArticles([], 0);
    }
  }

  async #saveArticle(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const errorNode = this.root.querySelector('[data-article-error]');
    const submitButton = this.root.querySelector('[data-article-submit]');
    DomSanitizer.setText(errorNode, '');
    submitButton.disabled = true;

    const formData = new FormData(form);
    const articleId = String(formData.get('articleId') ?? '').trim();
    const payload = {
      title: formData.get('title'),
      categoryId: formData.get('categoryId'),
      problem: formData.get('problem'),
      symptoms: formData.get('symptoms'),
      cause: formData.get('cause'),
      solution: formData.get('solution')
    };

    try {
      if (articleId) {
        await this.#articles.updateArticle(articleId, payload);
        this.#toast.show('Artículo actualizado correctamente.');
      } else {
        await this.#articles.createArticle(payload);
        this.#toast.show('Artículo publicado correctamente.');
      }
      this.#resetEditor();
      await this.#loadArticles(this.#readFilterValues());
      if (this.#canModerate) {
        await this.#loadQdrantAudit({ silentError: true });
      }
    } catch (cause) {
      DomSanitizer.setText(errorNode, cause?.message || 'No se pudo guardar el artículo.');
    } finally {
      submitButton.disabled = false;
    }
  }

  #startEdit(article) {
    const form = this.root.querySelector('#article-form');
    if (!form) {
      return;
    }
    form.elements.articleId.value = String(article.id ?? '');
    form.elements.title.value = article.title;
    form.elements.categoryId.value = String(article.categoryId ?? '');
    form.elements.problem.value = article.problem;
    form.elements.symptoms.value = article.symptoms;
    form.elements.cause.value = article.cause;
    form.elements.solution.value = article.solution;

    DomSanitizer.setText(this.root.querySelector('[data-form-title]'), `Editando artículo #${article.id}`);
    DomSanitizer.setText(this.root.querySelector('[data-article-submit]'), 'Actualizar artículo');
    const cancelButton = this.root.querySelector('[data-cancel-edit]');
    if (cancelButton) {
      cancelButton.hidden = false;
    }
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  #resetEditor() {
    const form = this.root.querySelector('#article-form');
    if (!form) {
      return;
    }
    form.reset();
    form.elements.articleId.value = '';
    DomSanitizer.setText(this.root.querySelector('[data-form-title]'), 'Publicar artículo de conocimiento');
    DomSanitizer.setText(this.root.querySelector('[data-article-submit]'), 'Guardar artículo');
    DomSanitizer.setText(this.root.querySelector('[data-article-error]'), '');
    const cancelButton = this.root.querySelector('[data-cancel-edit]');
    if (cancelButton) {
      cancelButton.hidden = true;
    }
  }

  #renderArticles(articles, total) {
    const listNode = this.root.querySelector('[data-knowledge-list]');
    const countNode = this.root.querySelector('[data-article-count]');
    const effectiveTotal = Number.isFinite(total) ? total : articles.length;
    DomSanitizer.setText(
      countNode,
      `${effectiveTotal} ${effectiveTotal === 1 ? 'artículo' : 'artículos'}`
    );

    if (!articles.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      DomSanitizer.setText(empty, 'No hay artículos que coincidan con los filtros actuales.');
      listNode.replaceChildren(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const article of articles) {
      fragment.append(this.#buildArticleCard(article));
    }
    listNode.replaceChildren(fragment);
  }

  #buildArticleCard(article) {
    const card = document.createElement('article');
    card.className = 'knowledge-card';

    const header = document.createElement('div');
    header.className = 'knowledge-card__heading';
    const titleWrap = document.createElement('div');
    const title = document.createElement('h3');
    DomSanitizer.setText(title, article.title || `Artículo #${article.id ?? ''}`);
    const category = document.createElement('p');
    category.className = 'incident-card__meta';
    DomSanitizer.setText(
      category,
      [article.categoryName || article.categoryCode, article.id ? `ID #${article.id}` : ''].filter(Boolean).join(' · ')
    );
    titleWrap.append(title, category);

    const badges = document.createElement('div');
    badges.className = 'knowledge-badges';
    badges.append(
      this.#createBadge(article.isActive ? 'Activo' : 'Inactivo', article.isActive ? 'badge--ok' : 'badge--muted'),
      this.#createBadge(article.isVerified ? 'Verificado' : 'Sin verificar', article.isVerified ? 'badge--ok' : 'badge--warn'),
      this.#createBadge(article.syncPending ? 'Sync pendiente' : 'Sincronizado', article.syncPending ? 'badge--warn' : 'badge--ok')
    );

    header.append(titleWrap, badges);
    card.append(header);

    const sections = [
      ['Problema', article.problem],
      ['Síntomas', article.symptoms],
      ['Causa raíz', article.cause],
      ['Solución', article.solution]
    ];
    for (const [labelText, bodyText] of sections) {
      if (!bodyText) {
        continue;
      }
      const section = document.createElement('div');
      section.className = 'knowledge-card__section';
      const label = document.createElement('strong');
      DomSanitizer.setText(label, `${labelText}: `);
      const body = document.createElement('span');
      DomSanitizer.setText(body, bodyText);
      section.append(label, body);
      card.append(section);
    }

    if (this.#canEdit && article.id) {
      const actions = document.createElement('div');
      actions.className = 'knowledge-actions';

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'button button--quiet';
      DomSanitizer.setText(editButton, 'Editar');
      editButton.addEventListener('click', () => this.#startEdit(article));
      actions.append(editButton);

      if (this.#canModerate) {
        const activeButton = document.createElement('button');
        activeButton.type = 'button';
        activeButton.className = 'button button--quiet';
        DomSanitizer.setText(activeButton, article.isActive ? 'Desactivar' : 'Activar');
        activeButton.addEventListener('click', () => this.#toggleState(article.id, { isActive: !article.isActive }, activeButton));

        const verifyButton = document.createElement('button');
        verifyButton.type = 'button';
        verifyButton.className = 'button button--quiet';
        DomSanitizer.setText(verifyButton, article.isVerified ? 'Quitar verificación' : 'Verificar');
        verifyButton.addEventListener('click', () => this.#toggleState(article.id, { isVerified: !article.isVerified }, verifyButton));

        actions.append(activeButton, verifyButton);
      }

      card.append(actions);
    }

    return card;
  }

  #createBadge(text, variant) {
    const badge = document.createElement('span');
    badge.className = `badge ${variant}`;
    DomSanitizer.setText(badge, text);
    return badge;
  }

  async #toggleState(id, patch, triggerButton) {
    triggerButton.disabled = true;
    try {
      await this.#articles.toggleArticleStatus(id, patch);
      this.#toast.show('Estado del artículo actualizado.');
      await this.#loadArticles(this.#readFilterValues());
      if (this.#canModerate) {
        await this.#loadQdrantAudit({ silentError: true });
      }
    } catch (cause) {
      this.#toast.show(cause?.message || 'No se pudo actualizar el estado del artículo.', { role: 'alert' });
      triggerButton.disabled = false;
    }
  }

  async #loadQdrantAudit({ silentError = false } = {}) {
    const errorNode = this.root.querySelector('[data-qdrant-error]');
    const summaryNode = this.root.querySelector('[data-qdrant-summary]');
    const detailsNode = this.root.querySelector('[data-qdrant-details]');
    DomSanitizer.setText(errorNode, '');

    try {
      const audit = await this.#articles.getQdrantAudit();
      const collection = audit.collection ?? {};
      const parity = audit.parity ?? {};
      const inSync = Boolean(parity.isInSync);
      DomSanitizer.setText(
        summaryNode,
        inSync
          ? `Paridad en orden: ${parity.mysqlCount ?? 0} artículos en MySQL y ${parity.qdrantCount ?? 0} puntos en Qdrant.`
          : `Desfase detectado: MySQL (${parity.mysqlCount ?? 0}) vs Qdrant (${parity.qdrantCount ?? 0}).`
      );

      const badge = this.#createBadge(
        inSync ? 'IN_SYNC' : 'OUT_OF_SYNC',
        inSync ? 'badge--ok' : 'badge--warn'
      );
      const meta = document.createElement('span');
      meta.className = 'muted';
      const pendingCount = Array.isArray(parity.syncPendingIds) ? parity.syncPendingIds.length : 0;
      DomSanitizer.setText(
        meta,
        `Colección: ${collection.collectionName ?? 'N/D'} (${collection.vectorSize ?? 0} dims, ${collection.distance ?? 'Cosine'}) · Pendientes: ${pendingCount}`
      );
      detailsNode.replaceChildren(badge, meta);
    } catch (cause) {
      if (!silentError) {
        DomSanitizer.setText(errorNode, cause?.message || 'No se pudo auditar Qdrant Cloud.');
      }
    }
  }

  async #syncQdrant() {
    const button = this.root.querySelector('[data-qdrant-sync]');
    const errorNode = this.root.querySelector('[data-qdrant-error]');
    DomSanitizer.setText(errorNode, '');
    button.disabled = true;
    DomSanitizer.setText(button, 'Sincronizando…');
    try {
      const result = await this.#articles.syncQdrant();
      this.#toast.show(
        `Sincronización completada: ${result.syncedCount ?? 0} de ${result.totalPending ?? 0} pendientes.`
      );
      await Promise.all([
        this.#loadQdrantAudit(),
        this.#loadArticles(this.#readFilterValues())
      ]);
    } catch (cause) {
      DomSanitizer.setText(errorNode, cause?.message || 'Error al sincronizar artículos con Qdrant.');
    } finally {
      button.disabled = false;
      DomSanitizer.setText(button, 'Sincronizar pendientes');
    }
  }
}

new KnowledgePage().mount();
