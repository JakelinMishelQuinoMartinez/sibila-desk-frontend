export class LoginRequestDto {
  constructor({ email, password }) {
    this.email = String(email ?? '').trim().toLowerCase();
    this.password = String(password ?? '');
  }

  validate() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) throw new Error('Escribe un correo electrónico válido.');
    if (!this.password) {
      throw new Error('Escribe tu contraseña.');
    }
    return this;
  }
}

export class AuthResponseDto {
  constructor(payload = {}) {
    this.token = payload.token ?? payload.accessToken ?? payload.data?.token ?? payload.data?.accessToken ?? null;
    this.user = payload.user ?? payload.data?.user ?? null;
  }

  validate() {
    if (typeof this.token !== 'string' || !this.token) {
      throw new Error('La API no devolvió un token de acceso válido.');
    }
    return this;
  }
}
