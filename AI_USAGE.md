# AI_USAGE — Registro de tutoría técnica y trazabilidad de uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-frontend`  
> **Versión SemVer:** `1.0.0-rc.1` *(pre-release previo a auditoría intensiva)*  
> **Responsables:** Dev 2 y Dev 3 (con alineación multi-repositorio asistida)  
> **Última actualización:** `2026-12-01`

---

## 1. Enfoque de uso de inteligencia artificial

La inteligencia artificial se utilizó como apoyo para revisar la documentación
de arquitectura y convenciones, preparar metadatos, implementar y revisar
estáticamente partes de US-07, US-08 y US-09, y completar la implementación
POO de US-14 (Base de Conocimiento, Asistente IA RAG y calificación por
estrellas) junto con la alineación de contratos contra `sibila-desk-backend` y
`sibila-desk-n8n-rag`. El equipo conserva la responsabilidad sobre las decisiones,
la revisión por pares y la aceptación final de release.

---

## 2. Herramienta y alcance de la asistencia

| Herramienta | Apoyo recibido | Etapa | Trabajo que sigue a cargo del equipo |
|---|---|---|---|
| Copilot | Revisión de documentos y metadatos; apoyo de implementación en frontend para US-07, US-08 y US-09; corrección de invocación HTTP y validación de gráficos | Inicialización, US-07, US-08 y US-09 | Revisión de integración continua |
| Antigravity (ROCAV-L) | Implementación POO completa de US-14, corrección de `CatalogService` (`GET /catalogs`), orden de `ThemeManager` / `NavbarComponent`, unión a `sibila-net`, acceso rápido de 4 cuentas demo por rol, documentación cruzada y pruebas unitarias/E2E multi-repositorio | US-14 y release `v1.0.0-rc.1` | Auditoría intensiva final y promoción a `v1.0.0` |

---

## 3. Participación por etapa

| Etapa | Hito SemVer | Asistencia de IA | Verificación registrada |
|---|---|---|---|
| Inicialización del repositorio | `v0.1.0-alpha` | Preparación de documentación y archivos de metadatos | Comprobado `package.json`, scripts y estructura base. |
| US-07 — Base del frontend | `v0.1.0-alpha` | Revisión de servidor estático, rutas permitidas, CSP, Docker y corrección de `fetch` | `node --check`, `tests/api-client.test.js` y verificación HTTP de rutas/cabeceras. |
| US-08 — Gestión de incidentes | `v0.1.0-alpha` | Creación/filtros de incidentes y corrección posterior de `CatalogService` + enlace hacia Asistente IA | Validado contra `GET /api/v1/catalogs` y `GET/POST /api/v1/incidents` reales. |
| US-09 — Dashboard analítico | `v0.1.0-alpha` | Gráficos SVG nativos, métricas de IA y corrección de orden de tema/navbar | Validado contra `/api/v1/analytics/summary` y `/trend` y pruebas de estrategia SVG. |
| US-14 — Conocimiento y Asistente IA | `v1.0.0-rc.1` *(candidato a `v1.0.0` tras auditoría)* | Implementación completa de vistas, DTOs, servicios, `RatingStarsComponent`, `/runtime-config.js`, selector de 4 cuentas demo por rol y unión a `sibila-net` | `npm test`, `node --check`, auditoría estática, reconstrucción Docker en `sibila-net` y verificación E2E sincronizada de los 3 repositorios. |

---

## 4. Archivos y componentes asistidos — Dev 2 y Dev 3

| Archivo o componente | Responsable / Rama | Verificación realizada |
|---|---|---|
| `README.md`, `CHANGELOG.md`, `AI_USAGE.md`, `.github/pull_request_template.md` | Dev 2 / Dev 3 (`feature/us-07-frontend-foundation`, `feature/us-14-knowledge-assistant-ui`) | Revisión de convenciones, ausencia de secretos y trazabilidad completa |
| `js/clients/api.client.js`, `js/store/auth.store.js`, `js/services/catalog.service.js`, `js/core/theme.manager.js`, `js/components/navbar.component.js` | Dev 2 + alineación Dev 3 (`feature/us-14-knowledge-assistant-ui`) | Pruebas unitarias en `tests/api-client.test.js` y `tests/us14-and-integration.test.js` |
| `pages/knowledge.html`, `js/pages/knowledge.page.js`, `js/dtos/article.dto.js`, `js/services/article.service.js` | Dev 3 (`feature/us-14-knowledge-assistant-ui`) | `node --check`, pruebas unitarias y contratos `GET/POST/PUT/PATCH /api/v1/knowledge*` |
| `pages/assistant.html`, `js/pages/assistant.page.js`, `js/dtos/ragAssistant.dto.js`, `js/services/aiAssistant.service.js`, `js/components/ratingStars.component.js` | Dev 3 (`feature/us-14-knowledge-assistant-ui`) | `node --check`, pruebas unitarias y verificación E2E contra `/api/v1/incidents/:id/assist(s)` y `/api/v1/ai-responses/:id/rating` |
| `docker-compose.yml`, `server/static.server.js`, `css/components.css`, `css/pages.css` | Dev 2 + Dev 3 (`feature/us-14-knowledge-assistant-ui`) | Contenedor `sibila-frontend` activo en red `sibila-net` y validación de rutas/CSP/CORS |

---

## 5. Criterios técnicos de referencia

| Criterio | Aplicación verificada |
|---|---|
| Aplicación multipágina | `index.html` y páginas independientes en `pages/` (`home`, `dashboard`, `incidents`, `knowledge`, `assistant`) |
| Frontera con el backend | Toda comunicación ocurre vía `ApiClient` hacia `sibila-desk-backend`; cero conexiones directas a MySQL, n8n, Qdrant o Gemini |
| Servidor y configuración | `server/static.server.js` con lista blanca explícita, CSP estricto y `/runtime-config.js` sin secretos |
| Interfaz y seguridad XSS | CSS Mobile-First Ivory/Obsidian, 0 emojis, iconos SVG propios y renderizado vía `DomSanitizer.setText` / `textContent` |
| Dashboard | Gráficos SVG nativos sin Chart.js ni Canvas |
| Pruebas y calidad | `node --test` con pruebas de cliente HTTP, gráficos SVG, catálogos, DTOs y servicios de US-14 |
