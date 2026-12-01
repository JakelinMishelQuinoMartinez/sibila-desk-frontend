import { BaseService } from '../core/base.service.js';

export class AnalyticsService extends BaseService {
  #query(filters = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== '' && value !== null && value !== undefined) query.set(key, String(value));
    }
    const serialized = query.toString();
    return serialized ? `?${serialized}` : '';
  }

  getSummary(filters) {
    return this.apiClient.get(`/analytics/summary${this.#query(filters)}`);
  }

  getTrend(filters) {
    return this.apiClient.get(`/analytics/trend${this.#query(filters)}`);
  }

  async getDashboard(filters) {
    const [summary, trend] = await Promise.all([
      this.getSummary(filters), this.getTrend(filters)
    ]);
    return { summary, trend };
  }
}
