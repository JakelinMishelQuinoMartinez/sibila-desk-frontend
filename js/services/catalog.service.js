import { BaseService } from '../core/base.service.js';

export class CatalogService extends BaseService {
  getCategories() {
    return this.apiClient.get('/catalogs/categories');
  }

  getPriorities() {
    return this.apiClient.get('/catalogs/priorities');
  }

  getStatuses() {
    return this.apiClient.get('/catalogs/statuses');
  }
}
