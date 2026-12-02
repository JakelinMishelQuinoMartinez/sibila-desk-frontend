# Registro de cambios

En este archivo se documentan los cambios importantes del proyecto.

## [Sin publicar]

### Notas de auditoría
- Preparado para auditoría intensiva previa a la etiqueta estable `1.0.0`.

## [1.0.0-rc.1] - 2026-12-01

### Añadido

- Selector rápido de cuentas demo por rol (`ADMIN`, `SUPPORT_LEAD`, `SUPPORT_TECH`, `REQUESTER`) en `index.html`, `pages/login.html` y `js/pages/login.page.js` usando mapa congelado y sin inline scripts bajo CSP.
- Pruebas unitarias adicionales en `tests/us14-and-integration.test.js` que validan la presencia de los cuatro roles demo en `index.html` y `pages/login.html`.
- Documentación interconectada de los 3 repositorios hermanos (`sibila-net`), tabla de cuentas demo y enlaces a entregables extra desde `README.md`.
- Vistas de US-14: `pages/knowledge.html` y `pages/assistant.html` con módulos ES 100% POO (`KnowledgePage`, `AssistantPage`, `ArticleService`, `AiAssistantService`, DTOs de artículos/RAG y `RatingStarsComponent` con SVG accesible de 1 a 5 estrellas).
- Soporte de administración de base de conocimiento (crear, editar, activar/verificar y auditoría/sincronización con Qdrant Cloud para roles autorizados).
- Ruta virtual `/runtime-config.js` en `server/static.server.js` exponiendo `apiBaseUrl` y `appVersion`.
- Pruebas unitarias en `tests/us14-and-integration.test.js` para `CatalogService`, `AuthStore`, DTOs de conocimiento/RAG y servicios de US-14.
- Enlace directo desde cada incidente hacia el Asistente IA (`/pages/assistant.html?incidentId=:id`) e inclusión de métricas de IA en `AnalyticsDto`.

### Corregido

- `CatalogService` ahora consulta `GET /api/v1/catalogs` con caché en memoria en lugar de subrutas inexistentes que devolvían 404.
- `docker-compose.yml` conecta el servicio `frontend` (`sibila-frontend`) a la red externa `sibila-net` compartida con backend, MySQL y n8n.
- Orden de renderizado en `home`, `incidents` y `dashboard`: `NavbarComponent` se monta antes de `ThemeManager.init()` para garantizar el funcionamiento del botón de cambio de tema y sincronizar los logotipos Ivory/Obsidian.
- `ApiClient` agrega `put()`, `patch()`, adjunta `status` y `payload` en errores HTTP y evita redirecciones en pruebas sin `globalThis.location`.

### Cambiado

- Alineación SemVer de pre-lanzamiento a `1.0.0-rc.1` en `package.json`, `AI_USAGE.md` y `README.md`.

## [0.1.0-alpha] - 2026-12-01

### Agregado

- Metadatos iniciales del repositorio de la interfaz web y guía para contribuir.
