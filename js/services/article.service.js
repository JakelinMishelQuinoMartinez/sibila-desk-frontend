import { BaseService } from '../core/base.service.js';
import { KnowledgeSearchMatcher } from '../core/knowledgeSearch.matcher.js';
import {
  ArticleResponseDto,
  CreateArticleDto,
  ToggleArticleStateDto,
  UpdateArticleDto
} from '../dtos/article.dto.js';

export class ArticleService extends BaseService {
  #buildQuery({ page = 1, limit = 20, categoryId = '', search = '' } = {}) {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (categoryId) {
      params.set('categoryId', String(categoryId));
    }
    if (String(search ?? '').trim()) {
      params.set('search', String(search).trim());
    }
    const serialized = params.toString();
    return serialized ? `?${serialized}` : '';
  }

  async getArticles(filters = {}) {
    const payload = await this.apiClient.get(`/knowledge${this.#buildQuery(filters)}`);
    const data = payload?.data ?? payload ?? {};
    const rawItems = Array.isArray(data.items)
      ? data.items
      : Array.isArray(data) ? data : [];
    return {
      items: rawItems.map((item) => new ArticleResponseDto(item)),
      total: Number(data.total ?? rawItems.length),
      page: Number(data.page ?? filters.page ?? 1),
      limit: Number(data.limit ?? filters.limit ?? 20),
      totalPages: Number(data.totalPages ?? 1)
    };
  }

  async searchNaturalLanguage(rawQuery, { limit = 5 } = {}) {
    const clean = String(rawQuery ?? '').trim();
    if (!clean) {
      return { items: [], total: 0 };
    }
    const { items } = await this.getArticles({ limit: 100 });
    const ranked = KnowledgeSearchMatcher.rank(items, clean, { limit });
    return {
      items: ranked,
      total: ranked.length
    };
  }

  async getArticleById(id) {
    const payload = await this.apiClient.get(`/knowledge/${encodeURIComponent(id)}`);
    return new ArticleResponseDto(payload);
  }

  async createArticle(input) {
    const dto = new CreateArticleDto(input).validate();
    const payload = await this.apiClient.post('/knowledge', dto.toJSON());
    return new ArticleResponseDto(payload);
  }

  async updateArticle(id, input) {
    const dto = new UpdateArticleDto(input).validate();
    const payload = await this.apiClient.put(`/knowledge/${encodeURIComponent(id)}`, dto.toJSON());
    return new ArticleResponseDto(payload);
  }

  async toggleArticleStatus(id, input) {
    const dto = new ToggleArticleStateDto(input).validate();
    const payload = await this.apiClient.patch(`/knowledge/${encodeURIComponent(id)}/status`, dto.toJSON());
    return new ArticleResponseDto(payload);
  }

  async syncQdrant() {
    const payload = await this.apiClient.post('/knowledge/sync-qdrant', {});
    return payload?.data ?? payload ?? {};
  }

  async getQdrantAudit() {
    const payload = await this.apiClient.get('/knowledge/qdrant-audit');
    return payload?.data ?? payload ?? {};
  }
}
