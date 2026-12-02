import { BaseService } from '../core/base.service.js';

export class CatalogService extends BaseService {
  #cachePromise = null;

  async getAll({ force = false } = {}) {
    if (force || !this.#cachePromise) {
      this.#cachePromise = this.apiClient
        .get('/catalogs', { auth: false })
        .then((payload) => {
          const data = payload?.data ?? payload ?? {};
          return {
            areas: Array.isArray(data.areas) ? data.areas : [],
            roles: Array.isArray(data.roles) ? data.roles : [],
            categories: Array.isArray(data.categories) ? data.categories : [],
            incidentStatuses: Array.isArray(data.incidentStatuses) ? data.incidentStatuses : [],
            priorityLevels: Array.isArray(data.priorityLevels) ? data.priorityLevels : []
          };
        })
        .catch((error) => {
          this.#cachePromise = null;
          throw error;
        });
    }
    return this.#cachePromise;
  }

  async getCategories() {
    const { categories } = await this.getAll();
    return categories;
  }

  async getPriorities() {
    const { priorityLevels } = await this.getAll();
    return priorityLevels;
  }

  async getStatuses() {
    const { incidentStatuses } = await this.getAll();
    return incidentStatuses;
  }

  async getAreas() {
    const { areas } = await this.getAll();
    return areas;
  }

  async getRoles() {
    const { roles } = await this.getAll();
    return roles;
  }
}
