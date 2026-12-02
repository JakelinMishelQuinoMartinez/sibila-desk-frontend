export const appConfig = Object.freeze({
  apiBaseUrl: globalThis.SIBILA_API_BASE_URL || 'http://localhost:3000/api/v1',
  tokenKey: 'sibila.accessToken',
  themeKey: 'sibila.theme'
});
