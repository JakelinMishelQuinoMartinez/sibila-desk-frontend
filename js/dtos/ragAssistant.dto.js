export class AssistRequestDto {
  #incidentId;
  #title;
  #description;
  #categoryCode;
  #topK;

  constructor({ incidentId, title, description, categoryCode, topK } = {}) {
    this.#incidentId = Number(incidentId);
    this.#title = String(title ?? '').trim();
    this.#description = String(description ?? '').trim();
    this.#categoryCode = String(categoryCode ?? '').trim();
    this.#topK = topK === undefined || topK === '' || topK === null ? undefined : Number(topK);
  }

  get incidentId() {
    return this.#incidentId;
  }

  validate() {
    if (!Number.isInteger(this.#incidentId) || this.#incidentId < 1) {
      throw new Error('Selecciona un incidente válido para consultar al asistente IA.');
    }
    if (!this.#description) {
      throw new Error('Escribe una descripción del problema para consultar al asistente IA.');
    }
    if (this.#topK !== undefined && (!Number.isInteger(this.#topK) || this.#topK < 1 || this.#topK > 10)) {
      throw new Error('El parámetro topK debe ser un entero entre 1 y 10.');
    }
    return this;
  }

  toJSON() {
    const body = { description: this.#description };
    if (this.#title) {
      body.title = this.#title;
    }
    if (this.#categoryCode) {
      body.categoryCode = this.#categoryCode;
    }
    if (this.#topK !== undefined) {
      body.topK = this.#topK;
    }
    return body;
  }
}

export class ChatAssistRequestDto {
  #title;
  #description;
  #categoryCode;
  #topK;

  constructor({ title, description, categoryCode, topK } = {}) {
    this.#title = String(title ?? '').trim();
    this.#description = String(description ?? '').trim();
    this.#categoryCode = String(categoryCode ?? '').trim();
    this.#topK = topK === undefined || topK === '' || topK === null ? undefined : Number(topK);
  }

  validate() {
    if (!this.#description) {
      throw new Error('Escribe una descripción del problema para consultar al asistente IA.');
    }
    if (this.#topK !== undefined && (!Number.isInteger(this.#topK) || this.#topK < 1 || this.#topK > 5)) {
      throw new Error('El parámetro topK debe ser un entero entre 1 y 5.');
    }
    return this;
  }

  toJSON() {
    const body = { description: this.#description };
    if (this.#title) {
      body.title = this.#title;
    }
    if (this.#categoryCode) {
      body.categoryCode = this.#categoryCode;
    }
    if (this.#topK !== undefined) {
      body.topK = this.#topK;
    }
    return body;
  }
}

export class AssistResponseDto {
  constructor(payload = {}) {
    const source = payload?.data ?? payload ?? {};
    this.queryId = source.queryId ?? source.query_id ?? null;
    this.responseId = source.responseId ?? source.response_id ?? source.id ?? null;
    this.incidentId = source.incidentId ?? source.incident_id ?? null;
    this.status = String(source.status ?? 'NO_RESULTS').toUpperCase();
    this.question = String(source.question ?? '');
    this.suggestedSolution = String(source.suggestedSolution ?? source.suggested_solution ?? '');
    this.recommendedSteps = Array.isArray(source.recommendedSteps)
      ? source.recommendedSteps.map((step) => String(step ?? '').trim()).filter(Boolean)
      : [];
    this.sources = Array.isArray(source.sources)
      ? source.sources.map((item) => ({
        articleId: item.articleId ?? item.id ?? null,
        title: String(item.title ?? ''),
        categoryCode: String(item.categoryCode ?? item.category_code ?? ''),
        categoryName: String(item.categoryName ?? item.category_name ?? ''),
        similarityScore: Number(item.similarityScore ?? item.score ?? 0)
      }))
      : [];
    this.appliedThreshold = Number(source.appliedThreshold ?? 0.6);
    this.modelUsed = String(source.modelUsed ?? source.model_used ?? 'none');
    this.rating = source.rating && typeof source.rating === 'object'
      ? {
        id: source.rating.id ?? null,
        score: Number(source.rating.score ?? 0),
        comment: source.rating.comment ? String(source.rating.comment) : '',
        createdAt: source.rating.createdAt ?? ''
      }
      : null;
    this.createdAt = source.createdAt ?? source.created_at ?? '';
  }
}

export class CreateRatingDto {
  #score;
  #comment;

  constructor({ score, comment = '' } = {}) {
    this.#score = Number(score);
    this.#comment = String(comment ?? '').trim();
  }

  validate() {
    if (!Number.isInteger(this.#score) || this.#score < 1 || this.#score > 5) {
      throw new Error('Selecciona una calificación entre 1 y 5 estrellas.');
    }
    if (this.#comment.length > 1000) {
      throw new Error('El comentario no debe exceder 1000 caracteres.');
    }
    return this;
  }

  toJSON() {
    const body = { score: this.#score };
    if (this.#comment) {
      body.comment = this.#comment;
    }
    return body;
  }
}
