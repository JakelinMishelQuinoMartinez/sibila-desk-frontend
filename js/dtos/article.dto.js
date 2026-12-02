const requireText = (value, message) => {
  const normalized = String(value ?? '').trim();
  if (!normalized) {
    throw new Error(message);
  }
  return normalized;
};

const requireCategoryId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Selecciona una categoría válida para el artículo.');
  }
  return id;
};

class BaseArticleWriteDto {
  #title;
  #problem;
  #symptoms;
  #cause;
  #solution;
  #categoryId;

  constructor({ title, problem, symptoms, cause, solution, categoryId } = {}) {
    this.#title = String(title ?? '').trim();
    this.#problem = String(problem ?? '').trim();
    this.#symptoms = String(symptoms ?? '').trim();
    this.#cause = String(cause ?? '').trim();
    this.#solution = String(solution ?? '').trim();
    this.#categoryId = Number(categoryId);
  }

  validate() {
    this.#title = requireText(this.#title, 'Escribe un título para el artículo.');
    this.#categoryId = requireCategoryId(this.#categoryId);
    this.#problem = requireText(this.#problem, 'Describe el problema del artículo.');
    this.#symptoms = requireText(this.#symptoms, 'Describe los síntomas observados.');
    this.#cause = requireText(this.#cause, 'Describe la causa raíz identificada.');
    this.#solution = requireText(this.#solution, 'Describe la solución paso a paso.');
    return this;
  }

  toJSON() {
    return {
      title: this.#title,
      problem: this.#problem,
      symptoms: this.#symptoms,
      cause: this.#cause,
      solution: this.#solution,
      categoryId: this.#categoryId
    };
  }
}

export class CreateArticleDto extends BaseArticleWriteDto {}

export class UpdateArticleDto extends BaseArticleWriteDto {}

export class ToggleArticleStateDto {
  #isActive;
  #isVerified;

  constructor({ isActive, isVerified } = {}) {
    this.#isActive = typeof isActive === 'boolean' ? isActive : undefined;
    this.#isVerified = typeof isVerified === 'boolean' ? isVerified : undefined;
  }

  validate() {
    if (this.#isActive === undefined && this.#isVerified === undefined) {
      throw new Error('Debes indicar al menos un estado (activo o verificado) para actualizar.');
    }
    return this;
  }

  toJSON() {
    const body = {};
    if (this.#isActive !== undefined) {
      body.isActive = this.#isActive;
    }
    if (this.#isVerified !== undefined) {
      body.isVerified = this.#isVerified;
    }
    return body;
  }
}

export class ArticleResponseDto {
  constructor(payload = {}) {
    const source = payload?.data ?? payload ?? {};
    this.id = source.id ?? source.articleId ?? source.article_id ?? null;
    this.title = String(source.title ?? '');
    this.problem = String(source.problem ?? '');
    this.symptoms = String(source.symptoms ?? '');
    this.cause = String(source.cause ?? '');
    this.solution = String(source.solution ?? '');
    this.isActive = Boolean(source.isActive ?? source.is_active ?? true);
    this.isVerified = Boolean(source.isVerified ?? source.is_verified ?? false);
    this.syncPending = Boolean(source.syncPending ?? source.sync_pending ?? false);
    this.createdAt = source.createdAt ?? source.created_at ?? '';
    this.updatedAt = source.updatedAt ?? source.updated_at ?? '';
    this.categoryId = source.category?.id ?? source.categoryId ?? source.category_id ?? null;
    this.categoryCode = source.category?.code ?? source.categoryCode ?? source.category_code ?? '';
    this.categoryName = source.category?.name ?? source.categoryName ?? source.category_name ?? '';
  }
}
