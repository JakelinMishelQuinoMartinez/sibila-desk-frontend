import { BaseService } from '../core/base.service.js';
import { LoginRequestDto, AuthResponseDto } from '../dtos/auth.dto.js';
import { authStore } from '../store/auth.store.js';

export class AuthService extends BaseService {
  async login(credentials) {
    const request = new LoginRequestDto(credentials).validate();
    const payload = await this.apiClient.post('/auth/login', request, { auth: false });
    const response = new AuthResponseDto(payload).validate();
    authStore.setToken(response.token);
    return response;
  }

  logout() {
    authStore.clear();
  }
}
