import { BaseComponent } from '../core/base.component.js';
import { DomSanitizer } from '../core/dom.sanitizer.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STAR_PATH = 'M12 3.2 14.7 8.7l6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.2Z';

export class RatingStarsComponent extends BaseComponent {
  #responseId;
  #existingRating;
  #onSubmit;
  #selectedScore;

  constructor(root, { responseId, existingRating = null, onSubmit = async () => {} } = {}) {
    super(root);
    this.#responseId = responseId;
    this.#existingRating = existingRating;
    this.#onSubmit = onSubmit;
    this.#selectedScore = Number(existingRating?.score ?? 0);
  }

  #createStarSvg(filled) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', STAR_PATH);
    path.setAttribute('fill', filled ? 'currentColor' : 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.75');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    return svg;
  }

  render() {
    const box = document.createElement('div');
    box.className = 'rating-box';

    if (this.#existingRating && Number(this.#existingRating.score) >= 1) {
      this.#renderReadOnly(box, this.#existingRating);
      this.root.replaceChildren(box);
      return this.root;
    }

    const heading = document.createElement('p');
    heading.className = 'rating-box__title';
    DomSanitizer.setText(heading, 'Califica la utilidad de esta respuesta (1 a 5 estrellas)');

    const starsRow = document.createElement('div');
    starsRow.className = 'rating-stars';
    starsRow.setAttribute('role', 'radiogroup');
    starsRow.setAttribute('aria-label', 'Calificación de 1 a 5 estrellas');

    const starButtons = [];
    const syncStars = (previewScore) => {
      const effective = previewScore || this.#selectedScore;
      starButtons.forEach((button, index) => {
        const starValue = index + 1;
        const active = starValue <= effective;
        button.classList.toggle('rating-star--active', active);
        button.setAttribute('aria-checked', String(starValue === this.#selectedScore));
        button.replaceChildren(this.#createStarSvg(active));
      });
    };

    for (let score = 1; score <= 5; score += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'rating-star';
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-label', `Calificar con ${score} ${score === 1 ? 'estrella' : 'estrellas'}`);
      button.setAttribute('aria-checked', 'false');
      button.addEventListener('mouseenter', () => syncStars(score));
      button.addEventListener('mouseleave', () => syncStars(0));
      button.addEventListener('click', () => {
        this.#selectedScore = score;
        syncStars(0);
      });
      starButtons.push(button);
      starsRow.append(button);
    }
    syncStars(0);

    const commentInput = document.createElement('textarea');
    commentInput.className = 'rating-comment';
    commentInput.rows = 2;
    commentInput.maxLength = 1000;
    commentInput.placeholder = 'Comentario opcional sobre la utilidad de la respuesta…';
    commentInput.setAttribute('aria-label', 'Comentario opcional sobre la calificación');

    const controls = document.createElement('div');
    controls.className = 'rating-box__controls';
    const submitButton = document.createElement('button');
    submitButton.type = 'button';
    submitButton.className = 'button button--quiet';
    DomSanitizer.setText(submitButton, 'Guardar calificación');

    const errorNode = document.createElement('p');
    errorNode.className = 'form-error';
    errorNode.setAttribute('role', 'alert');

    submitButton.addEventListener('click', async () => {
      DomSanitizer.setText(errorNode, '');
      if (this.#selectedScore < 1 || this.#selectedScore > 5) {
        DomSanitizer.setText(errorNode, 'Selecciona entre 1 y 5 estrellas antes de guardar.');
        return;
      }
      submitButton.disabled = true;
      DomSanitizer.setText(submitButton, 'Guardando…');
      try {
        const saved = await this.#onSubmit({
          responseId: this.#responseId,
          score: this.#selectedScore,
          comment: commentInput.value
        });
        this.#existingRating = {
          score: saved?.score ?? this.#selectedScore,
          comment: saved?.comment ?? commentInput.value.trim()
        };
        this.render();
      } catch (cause) {
        DomSanitizer.setText(errorNode, cause?.message || 'No se pudo guardar la calificación.');
        submitButton.disabled = false;
        DomSanitizer.setText(submitButton, 'Guardar calificación');
      }
    });

    controls.append(submitButton);
    box.append(heading, starsRow, commentInput, controls, errorNode);
    this.root.replaceChildren(box);
    return this.root;
  }

  #renderReadOnly(box, rating) {
    const score = Number(rating.score);
    const header = document.createElement('div');
    header.className = 'rating-box__readonly';

    const label = document.createElement('span');
    label.className = 'rating-box__title';
    DomSanitizer.setText(label, `Calificación registrada: ${score} / 5`);

    const stars = document.createElement('div');
    stars.className = 'rating-stars rating-stars--readonly';
    stars.setAttribute('aria-label', `${score} de 5 estrellas`);
    for (let i = 1; i <= 5; i += 1) {
      const iconWrap = document.createElement('span');
      iconWrap.className = i <= score ? 'rating-star rating-star--active' : 'rating-star';
      iconWrap.append(this.#createStarSvg(i <= score));
      stars.append(iconWrap);
    }

    header.append(label, stars);
    box.append(header);

    if (rating.comment) {
      const comment = document.createElement('p');
      comment.className = 'muted rating-box__saved-comment';
      DomSanitizer.setText(comment, rating.comment);
      box.append(comment);
    }
  }
}
