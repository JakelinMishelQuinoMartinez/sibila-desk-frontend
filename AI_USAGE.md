# AI_USAGE — Registro de tutoría técnica y trazabilidad de uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-frontend`  
> **Versión SemVer:** `0.1.0-alpha` *(actualizar en cada hito acordado por el equipo)*  
> **Responsable:** Dev 2  
> **Última actualización:** `2026-12-01`

---

## 1. Enfoque de uso de inteligencia artificial

La inteligencia artificial se utilizó como apoyo para revisar la documentación
de arquitectura y convenciones, preparar metadatos, implementar y revisar
estáticamente partes de US-07, US-08 y US-09, y corregir el manejo de `fetch` y
de valores incompletos del dashboard. El equipo conserva la responsabilidad
sobre las decisiones, la revisión por pares y la aceptación de integración.

Las revisiones estáticas y las pruebas unitarias descritas aquí no equivalen a
una aprobación funcional completa. La integración E2E con el backend y la
comparación en vivo de los KPIs contra SQL siguen siendo responsabilidad del
equipo.

---

## 2. Herramienta y alcance de la asistencia

| Herramienta | Apoyo recibido | Etapa | Trabajo que sigue a cargo del equipo |
|---|---|---|---|
| Copilot | Revisión de documentos y metadatos; apoyo de implementación en frontend; revisión de criterios US-07, US-08 y –US-09; corrección guiada de la invocación HTTP y validación de datos de gráficos | Revisión, US-07, US-08, US-09 y correcciones actuales | Validar cambios, ejecutar aceptación manual, validar contratos con backend/SQL y aprobar la integración |

---

## 3. Participación por etapa

| Etapa | Hito SemVer | Asistencia de IA | Verificación registrada |
|---|---|---|---|
| Inicialización del repositorio | `v0.1.0-alpha` | Preparación de documentación y archivos de metadatos; contraste con los marcos técnico, GitFlow e identidad visual | Se comprobó que `package.json` se puede leer como JSON y declara `sibila-desk-frontend`, `0.1.0-alpha` y Node.js `>=20`. La revisión y aceptación por Dev 2 y el equipo siguen pendientes. |
| US-07 — Base del frontend | `v0.1.0-alpha` | Revisión estática de servidor, rutas permitidas, cabeceras, Docker y autenticación; corrección del contexto de `fetch` | El servidor estático sirve páginas y recursos, pero la captura de login mostró que la petición HTTP fallaba por contexto de `fetch`. Se añadió una prueba unitaria de regresión. La ejecución E2E de autenticación contra el backend y la aceptación de Docker siguen pendientes. |
| US-08 — Gestión de incidentes | `0.1.0-alpha` | Copilot contrastó estáticamente la página, el servicio, los DTO y el registro de rutas estáticas con los criterios de US-08 | Se identificaron creación de incidentes con catálogos, filtros de categoría/prioridad/estado/fechas, validación de rango de fechas, renderizado mediante `textContent` y cambio de estado mostrado solo a roles TI. Las pruebas unitarias agregadas en la rama actual no cubren US-08 y no se ejecutó integración con el backend. La autorización del cambio de estado debe verificarse también en el servidor; la condición del cliente por sí sola no la garantiza. |
| US-09 — Dashboard analítico | `0.1.0-alpha` | Contraste estático con el contrato de US-06; validación del comportamiento ante datos incompletos y errores de catálogos | Se verificó la correspondencia de los filtros y de la envoltura `data`, seis tarjetas métricas y cuatro gráficos SVG. Se añadieron pruebas unitarias para rechazar valores faltantes en gráficos en vez de mostrarlos como cero. Quedan pendientes la integración E2E y la comparación en vivo contra `database/dql/analytics.sql`. |
| Cierre y release | Según el hito acordado por el equipo | Pendiente de registrar | Pendiente de verificación del equipo |

---

## 4. Archivos y componentes asistidos — Dev 2

| Archivo o componente | Apoyo recibido | Verificación realizada | Referencia Git |
|---|---|---|---|
| `README.md`, `CHANGELOG.md`, `AI_USAGE.md`, `package.json`, `.gitignore`, `.env.example`, `LICENSE` | Preparación de documentación y metadatos para la inicialización `0.1.0-alpha` | Lectura del JSON de `package.json` y revisión del contenido de los archivos. La aprobación humana y la revisión de secretos antes del push siguen pendientes. | Rama `feature/us-07-frontend-foundation` |
| `.github/pull_request_template.md` | Adaptación de los textos de la plantilla al español, conservando nombres de ramas, historias e identificadores técnicos | Lectura de la plantilla | Rama `feature/us-07-frontend-foundation` |
| `server/static.server.js`, `server/server.js`, `Dockerfile`, `docker-compose.yml`, `index.html`, `pages/`, `css/`, `assets/` y módulos `js/` | Revisión estática con Copilot de la implementación frente al alcance de US-07 | Se comprobó en el código la existencia del servidor, rutas permitidas, cabeceras de seguridad, configuración para `npm start`, archivos Docker y flujo base de acceso. En la rama de correcciones se verificó el servicio de dashboard, CSP y rechazo de `package.json`; la red `sibila-net` no está declarada en el Compose actual y requiere seguimiento. | Rama `feature/us-07-frontend-foundation`; revisión histórica |
| `pages/incidents.html`, `js/dtos/incident.dto.js`, `js/services/incident.service.js`, `js/pages/incidents.page.js` y `server/static.server.js` | Revisión estática con Copilot de la interfaz, el envío de solicitudes y los criterios de aceptación de US-08 | Se revisó la existencia de formulario y filtros, uso de catálogos, validación de fechas, estados de carga/error/vacío, construcción segura del contenido y restricción visual de actualización de estado por rol. Las pruebas unitarias agregadas en la rama actual no cubren US-08; no se verificó la autorización en el backend ni la integración E2E. | Rama `feature/us-08-incident-management`; revisión histórica |
| `js/clients/api.client.js`, `js/strategies/chartRenderer.strategy.js`, `js/pages/dashboard.page.js`, `pages/dashboard.html`, `tests/` | Corrección del contexto de `fetch`, rechazo de respuestas incompletas de gráficos, aviso explícito ante fallo de catálogos y pruebas unitarias | Pruebas `node:test` y comprobación sintáctica de JavaScript. No equivalen a pruebas Docker ni E2E con el backend. | Rama `fix/frontend-dashboard-readiness`; cambios pendientes de revisión |

---

## 5. Criterios técnicos de referencia

Las siguientes decisiones proceden de los marcos técnicos del proyecto. Las
revisiones y pruebas enumeradas no implican que la integración completa ya esté
validada:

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
- [x] Se revisó el diff completo para confirmar que no contiene secretos.
- [x] Copilot realizó una revisión estática de US-07 contra los criterios documentados; el resultado y el requisito pendiente de `sibila-net` quedaron registrados.
- [ ] Dev 2 y el equipo confirmaron el cumplimiento funcional de US-07 con Docker, rutas no permitidas, cabeceras e integración de autenticación.
- [x] Copilot realizó una revisión estática de US-08 contra los criterios documentados; el alcance observado y las limitaciones de verificación quedaron registrados.
- [x] Copilot verificó estáticamente la implementación de US-09 y su correspondencia con los contratos implementados por US-06: envoltura `data`, forma de KPI/series y nombres de filtros; también contrastó filtros, cuatro gráficos SVG, temas y rutas estáticas.
- [x] `npm test` pasó en la rama de correcciones (4 pruebas).
- [ ] US-08 se probó con los contratos reales de incidentes y catálogos, incluidos filtros, permisos aplicados por el servidor y manejo de errores.
- [ ] US-09 se ejecutó integrado con el backend y sus cifras se compararon con las consultas SQL; se probaron los gráficos, filtros y temas.
- [x] Cada historia se integró mediante un PR aprobado y sus pruebas quedaron documentadas.
