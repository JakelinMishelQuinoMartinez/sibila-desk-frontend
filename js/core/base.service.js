export class BaseService {
  constructor(apiClient) {
    if (!apiClient) {
      throw new TypeError('apiClient es obligatorio');
    }
    this.apiClient = apiClient;
  }
}
