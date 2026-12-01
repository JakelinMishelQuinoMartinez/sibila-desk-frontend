# AI_USAGE — Registro de tutoría técnica y trazabilidad de uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-frontend`  
> **Versión SemVer:** `0.1.0-alpha` *(actualizar en cada hito acordado por el equipo)*  
> **Responsable:** Dev 2  
> **Última actualización:** `2026-12-01`

---

## 1. Enfoque de uso de inteligencia artificial

La inteligencia artificial se utilizó como apoyo para revisar la documentación de arquitectura y convenciones del proyecto, preparar los metadatos iniciales, contrastar la implementación de US-07 con sus criterios de aceptación, implementar el dashboard de US-09 y revisar su compatibilidad con los contratos de analítica de US-06. El apoyo no sustituye las decisiones técnicas, la revisión por pares ni las pruebas de integración y aceptación que debe realizar el
equipo.

La revisión de US-07 fue estática: se compararon los archivos y el código disponibles con los criterios documentados. No equivale a una aprobación de cumplimiento ni sustituye las pruebas de ejecución, integración y aceptación del equipo.

---

## 2. Herramienta y alcance de la asistencia

| Herramienta | Apoyo recibido | Etapa | Trabajo que sigue a cargo del equipo |
|---|---|---|---|
| Copilot | Revisión de los documentos de Sibila Desk; preparación de documentación y metadatos; contraste estático de la implementación con los criterios de US-07; orientación sobre la plantilla de PR | Inicialización y revisión de US-07 | Confirmar decisiones, ejecutar las pruebas, completar la validación del equipo y aprobar la integración |

---

## 3. Participación por etapa

| Etapa | Hito SemVer | Asistencia de IA | Verificación registrada |
|---|---|---|---|
| Inicialización del repositorio | `v0.1.0-alpha` | Preparación de documentación y archivos de metadatos; contraste con los marcos técnico, GitFlow e identidad visual | Se comprobó que `package.json` se puede leer como JSON y declara `sibila-desk-frontend`, `0.1.0-alpha` y Node.js `>=20`. La revisión y aceptación por Dev 2 y el equipo siguen pendientes. |
| US-07 — Base del frontend | `v0.1.0-alpha` | Copilot comparó estáticamente los archivos de la rama con los criterios de aceptación de US-07 | Se identificó la base del servidor Node.js con lista de rutas permitidas y cabeceras de seguridad, los archivos Docker, la página de acceso y los módulos base de autenticación. No se ejecutaron la aplicación, Docker ni pruebas contra el backend. Se observó que `docker-compose.yml` no declara la red compartida `sibila-net`; queda pendiente comprobar o ajustar ese requisito y validar el flujo completo. |
| US-08 — Gestión de incidentes | `0.1.0-alpha` | Copilot contrastó estáticamente la página, el servicio, los DTO y el registro de rutas estáticas con los criterios de US-08 | Se identificaron creación de incidentes con catálogos, filtros de categoría/prioridad/estado/fechas, validación de rango de fechas, renderizado mediante `textContent` y cambio de estado mostrado solo a roles TI. No hay pruebas automatizadas en el repositorio y no se ejecutó integración con el backend. La autorización del cambio de estado debe verificarse también en el servidor; la condición del cliente por sí sola no la garantiza. |
| US-09 — Dashboard analítico | `0.1.0-alpha` | Contraste estático con los contratos implementados en US-06 | Se verificó la correspondencia con `data.kpis` de `/analytics/summary`, `data.series` de `/analytics/trend` y los filtros `startDate`, `endDate`, `categoryId`, `priorityId` y `granularity`. El panel presenta seis indicadores y cuatro gráficos SVG nativos; incluye granularidad diaria/semanal, filtros combinados, tema Ivory/Obsidian y rutas permitidas. Queda pendiente ejecutar la integración y comparar resultados en vivo contra `database/dql/analytics.sql`. |
| Cierre y release | Según el hito acordado por el equipo | Pendiente de registrar | Pendiente de verificación del equipo |

---

## 4. Archivos y componentes asistidos — Dev 2

| Archivo o componente | Apoyo recibido | Verificación realizada | Referencia Git |
|---|---|---|---|
| `README.md`, `CHANGELOG.md`, `AI_USAGE.md`, `package.json`, `.gitignore`, `.env.example`, `LICENSE` | Preparación de documentación y metadatos para la inicialización `0.1.0-alpha` | Lectura del JSON de `package.json` y revisión del contenido de los archivos. La aprobación humana y la revisión de secretos antes del push siguen pendientes. | Rama `feature/us-07-frontend-foundation` |
| `.github/pull_request_template.md` | Adaptación de los textos de la plantilla al español, conservando nombres de ramas, historias e identificadores técnicos | Lectura de la plantilla; validación por el equipo pendiente | Rama `feature/us-07-frontend-foundation` |
| `server/static.server.js`, `server/server.js`, `Dockerfile`, `docker-compose.yml`, `index.html`, `pages/`, `css/`, `assets/` y módulos `js/` | Revisión estática con Copilot de la implementación frente al alcance de US-07 | Se comprobó en el código la existencia del servidor, rutas permitidas, cabeceras de seguridad, configuración para `npm start`, archivos Docker y flujo base de acceso. No se ejecutaron pruebas; la red `sibila-net` no está declarada en el Compose actual y requiere seguimiento. | Rama `feature/us-07-frontend-foundation`; esta revisión aún no tiene commit propio |
| `pages/incidents.html`, `js/dtos/incident.dto.js`, `js/services/incident.service.js`, `js/pages/incidents.page.js` y `server/static.server.js` | Revisión estática con Copilot de la interfaz, el envío de solicitudes y los criterios de aceptación de US-08 | Se revisó la existencia de formulario y filtros, uso de catálogos, validación de fechas, estados de carga/error/vacío, construcción segura del contenido y restricción visual de actualización de estado por rol. No hay pruebas automatizadas registradas y no se verificó la autorización en el backend ni la integración E2E. | Rama `feature/us-08-incident-management`; esta revisión aún no tiene commit propio |
| `pages/dashboard.html`, `js/dtos/analytics.dto.js`, `js/services/analytics.service.js`, `js/strategies/*`, `js/pages/dashboard.page.js`, `css/pages.css` y `server/static.server.js` | Implementación de US-09 y contraste estático del DTO con la API de US-06 | Se contrastaron los nombres y la estructura de `AnalyticsSummaryDto`, la serie temporal y los parámetros de `AnalyticsFilterDto`. El DTO adapta los campos de periodo, tasa y promedio de resolución, categoría principal, categorías, prioridades y tendencia. Se verificó la creación de cuatro gráficos SVG nativos, filtros combinados y rutas estáticas. La ejecución de la aplicación y el contraste de valores en vivo con DQL siguen pendientes. | Rama `feature/us-09-analytics-dashboard`; revisión sin commit propio |

---

## 5. Criterios técnicos de referencia

Las siguientes decisiones proceden de los marcos técnicos del proyecto. Las revisiones estáticas de US-07, US-08 y US-09 contrastaron los archivos disponibles con los requisitos pertinentes; su presencia en esta lista no implica que
todos estén implementados o comprobados:

| Criterio | Aplicación prevista |
|---|---|
| Aplicación multipágina | HTML semántico con `index.html` en la raíz y páginas independientes dentro de `pages/` |
| Frontera con el backend | El frontend consume la API mediante un cliente HTTP; no se conecta directamente a MySQL, n8n, Qdrant ni Gemini |
| Servidor y configuración | Servidor estático Node.js con lista permitida de rutas y configuración pública sin credenciales |
| Interfaz | CSS Mobile-First, temas Ivory/Obsidian, accesibilidad y textos visibles en español |
| Dashboard | Gráficos SVG nativos verificados estáticamente en US-09; no usar Chart.js ni Canvas |
| Seguridad y colaboración | No versionar secretos; integrar cambios mediante PR revisado, sin commits directos a `main` o `develop` |

---

## 6. Verificación pendiente antes de integrar y publicar

- [x] Dev 2 y el equipo revisaron y aceptaron los archivos iniciales.
- [x] Se confirmó que `.env` está excluido de Git y que no hay credenciales en el diff.
- [x] Copilot realizó una revisión estática de US-07 contra los criterios documentados; el resultado y el requisito pendiente de `sibila-net` quedaron registrados.
- [x] Dev 2 confirmó el cumplimiento funcional de US-07 mediante ejecución local y Docker, pruebas de rutas no permitidas, cabeceras de seguridad e integración de autenticación.
- [x] Copilot realizó una revisión estática de US-08 contra los criterios documentados; el alcance observado y las limitaciones de verificación quedaron registrados.
- [x] Copilot verificó estáticamente la implementación de US-09 y su correspondencia con los contratos implementados por US-06: envoltura `data`, forma de KPI/series y nombres de filtros; también contrastó filtros, cuatro gráficos SVG, temas y rutas estáticas.
- [ ] US-08 se probó con los contratos reales de incidentes y catálogos, incluidos filtros, permisos aplicados por el servidor y manejo de errores.
- [ ] US-09 se ejecutó integrado con el backend y sus cifras se compararon con las consultas SQL; se probaron los gráficos, filtros y temas.
- [ ] Cada historia se integró mediante un PR aprobado y sus pruebas quedaron documentadas.
- [ ] La versión de este archivo coincide con el hito SemVer acordado para el release.
