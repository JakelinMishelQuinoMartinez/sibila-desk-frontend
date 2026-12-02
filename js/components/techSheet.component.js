import { BaseComponent } from '../core/base.component.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';

export class TechSheetComponent extends BaseComponent {
  #buildBadge(text, variant) {
    const badge = document.createElement('span');
    badge.className = `badge ${variant}`;
    DomSanitizer.setText(badge, text);
    return badge;
  }

  #buildSection(label, content) {
    const section = document.createElement('section');
    section.className = 'tech-sheet__section';
    const heading = document.createElement('h4');
    DomSanitizer.setText(heading, label);
    const body = document.createElement('p');
    DomSanitizer.setText(body, content || 'Sin información registrada.');
    section.append(heading, body);
    return section;
  }

  render(article = {}) {
    const container = document.createElement('article');
    container.className = 'tech-sheet';

    const header = document.createElement('header');
    header.className = 'tech-sheet__header';

    const headingGroup = document.createElement('div');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'eyebrow';
    DomSanitizer.setText(
      eyebrow,
      [
        article.id ? `Ficha técnica · Artículo #${article.id}` : 'Ficha técnica',
        article.categoryName || article.categoryCode
      ].filter(Boolean).join(' · ')
    );

    const title = document.createElement('h3');
    DomSanitizer.setText(title, article.title || 'Artículo sin título');
    headingGroup.append(eyebrow, title);

    const badges = document.createElement('div');
    badges.className = 'knowledge-badges';
    badges.append(
      this.#buildBadge(article.isActive ? 'Activo' : 'Inactivo', article.isActive ? 'badge--ok' : 'badge--danger'),
      this.#buildBadge(article.isVerified ? 'Verificado' : 'Sin verificar', article.isVerified ? 'badge--ok' : 'badge--warn'),
      this.#buildBadge(article.syncPending ? 'Sync pendiente' : 'Sincronizado', article.syncPending ? 'badge--warn' : 'badge--ok')
    );

    header.append(headingGroup, badges);
    container.append(header);

    const grid = document.createElement('div');
    grid.className = 'tech-sheet__grid';
    grid.append(
      this.#buildSection('Problema reportado', article.problem),
      this.#buildSection('Síntomas observados', article.symptoms),
      this.#buildSection('Causa raíz', article.cause),
      this.#buildSection('Solución paso a paso', article.solution)
    );
    container.append(grid);

    this.root.replaceChildren(container);
    return this.root;
  }
}
