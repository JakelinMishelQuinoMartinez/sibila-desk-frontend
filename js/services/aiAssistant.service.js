import { BaseService } from '../core/base.service.js';
import {
  AssistRequestDto,
  AssistResponseDto,
  ChatAssistRequestDto,
  CreateRatingDto
} from '../dtos/ragAssistant.dto.js';

export class AiAssistantService extends BaseService {
  async chat(input = {}) {
    const dto = new ChatAssistRequestDto(input).validate();
    const payload = await this.apiClient.post('/ai-assistant/chat', dto.toJSON());
    return new AssistResponseDto(payload);
  }

  async requestAssistance(incidentId, input = {}) {
    const dto = new AssistRequestDto({ ...input, incidentId }).validate();
    const payload = await this.apiClient.post(
      `/incidents/${encodeURIComponent(dto.incidentId)}/assist`,
      dto.toJSON()
    );
    return new AssistResponseDto(payload);
  }

  async getIncidentAssists(incidentId) {
    const numericId = Number(incidentId);
    if (!Number.isInteger(numericId) || numericId < 1) {
      throw new Error('Selecciona un incidente válido para consultar su historial.');
    }
    const payload = await this.apiClient.get(`/incidents/${encodeURIComponent(numericId)}/assists`);
    const rows = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload) ? payload : [];
    return rows.map((row) => new AssistResponseDto(row));
  }

  async submitRating(responseId, input = {}) {
    const numericId = Number(responseId);
    if (!Number.isInteger(numericId) || numericId < 1) {
      throw new Error('Identificador de respuesta IA inválido.');
    }
    const dto = new CreateRatingDto(input).validate();
    const payload = await this.apiClient.post(
      `/ai-responses/${encodeURIComponent(numericId)}/rating`,
      dto.toJSON()
    );
    return payload?.data ?? payload ?? {};
  }
}
