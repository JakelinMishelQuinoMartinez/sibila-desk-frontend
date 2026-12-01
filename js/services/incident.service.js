import { BaseService } from '../core/base.service.js';
import { CreateIncidentDto, IncidentFiltersDto } from '../dtos/incident.dto.js';

const unwrapList = (payload, keys) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }
    if (Array.isArray(payload?.data?.[key])) {
      return payload.data[key];
    }
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [];
};

export class IncidentService extends BaseService {
  async getIncidents(filters = {}) {
    const query = new IncidentFiltersDto(filters).toQueryString();
    const payload = await this.apiClient.get(`/incidents${query}`);
    return unwrapList(payload, ['incidents', 'items', 'results']);
  }

  createIncident(input) {
    const incident = new CreateIncidentDto(input).validate();
    return this.apiClient.post('/incidents', incident);
  }

  updateStatus(id, statusId) {
    return this.apiClient.request(`/incidents/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { statusId: Number(statusId) }
    });
  }
}
