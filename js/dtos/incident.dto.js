const positiveId = (value, label) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new Error(`Selecciona ${label}.`);
  }
  return id;
};

export class CreateIncidentDto {
  constructor({ title, description, categoryId, priorityId } = {}) {
    this.title = String(title ?? '').trim();
    this.description = String(description ?? '').trim();
    this.categoryId = Number(categoryId);
    this.priorityId = Number(priorityId);
  }

  validate() {
    if (!this.title) {
      throw new Error('Escribe un título para el incidente.');
    }
    if (!this.description) {
      throw new Error('Escribe una descripción del incidente.');
    }
    this.categoryId = positiveId(this.categoryId, 'una categoría');
    this.priorityId = positiveId(this.priorityId, 'una prioridad');
    return this;
  }
}

export class IncidentFiltersDto {
  constructor({ categoryId, priorityId, statusId, startDate, endDate } = {}) {
    this.categoryId = categoryId || '';
    this.priorityId = priorityId || '';
    this.statusId = statusId || '';
    this.startDate = startDate || '';
    this.endDate = endDate || '';
  }

  toQueryString() {
    const params = new URLSearchParams();
    for (const key of ['categoryId', 'priorityId', 'statusId', 'startDate', 'endDate']) {
      if (this[key]) {
        params.set(key, this[key]);
      }
    }
    const query = params.toString();
    return query ? `?${query}` : '';
  }
}

export class IncidentResponseDto {
  constructor(payload = {}) {
    this.id = payload.id ?? payload.incidentId ?? payload.incident_id;
    this.title = payload.title ?? '';
    this.description = payload.description ?? '';
    this.category = payload.categoryName
      ?? payload.category_name
      ?? payload.category?.name
      ?? payload.category?.code
      ?? payload.category
      ?? '';
    this.priority = payload.priorityName
      ?? payload.priority_name
      ?? payload.priority?.name
      ?? payload.priority?.code
      ?? payload.priority
      ?? '';
    this.statusId = payload.statusId ?? payload.status_id ?? payload.status?.id ?? '';
    this.status = payload.statusName
      ?? payload.status_name
      ?? payload.status?.name
      ?? payload.status?.code
      ?? payload.status
      ?? '';
    this.createdAt = payload.createdAt ?? payload.created_at ?? '';
  }
}
