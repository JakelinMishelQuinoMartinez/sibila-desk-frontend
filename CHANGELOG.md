# Registro de cambios

En este archivo se documentan los cambios importantes del proyecto.

## [Sin publicar]

### Añadido

- Conexión directa del chat conversacional en lenguaje natural a Qdrant Cloud y Gemini 2.5 Flash vía `POST /api/v1/ai-assistant/chat` (`AiAssistantService.chat()`, `ChatAssistRequestDto`) para consultas sin incidente o usuarios `REQUESTER`, manteniendo `POST /api/v1/incidents/:id/assist` para incidentes TI.
- Motor de búsqueda en lenguaje natural (`KnowledgeSearchMatcher`) con eliminación de palabras vacías, tolerancia a errores tipográficos (Levenshtein), normalización de guiones (`wifi` / `Wi-Fi`) y sinónimos bilingües ES/EN para `/buscar` y `/ficha <tema>`.
- Detección de comandos embebidos en texto natural (`/ficha`, `/ficha <id>`, `/buscar`, `/prompt`, `/limpiar`, `/ayuda`) en `ChatCommandParser`, enlace directo `Registrar incidente` ante detección de errores (con precarga en `pages/incidents.html`) y suite de integración completa en `tests/full-integration-suite.test.js`.
- Interfaz conversacional de Chat Sibila en `pages/assistant.html` estilo Nexo-Bot con saludo inicial, menú de opciones (`System Prompt`, `Ayuda y comandos`, `Historial del incidente`, `Borrar conversación`), modal y componente de ficha técnica (`TechSheetComponent`), y comandos slash (`/ficha`, `/ficha <id>`, `/buscar <texto>`, `/prompt`, `/limpiar`, `/ayuda`).
- Paletas de alto contraste WCAG AA en `css/tokens.css`, `css/base.css` y `ChartRendererStrategy` (incluyendo pruebas automáticas en `tests/theme-contrast.test.js` y `tests/sibila-chat.test.js`).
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

## [0.1.0-alpha] - 2026-12-01

### Agregado

- Metadatos iniciales del repositorio de la interfaz web y guía para contribuir.
