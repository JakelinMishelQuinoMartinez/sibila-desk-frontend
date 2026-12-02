# Interfaz web de Sibila Desk (`v1.0.0-rc.1`)

Interfaz web multipágina (MPA) 100% POO en JavaScript nativo (ES Modules) para gestionar incidentes TI, consultar analítica SQL en vivo, administrar la base de conocimiento y operar el Asistente IA RAG conectado a `sibila-desk-backend`.

> **Estado SemVer actual:** `1.0.0-rc.1` *(candidato de pre-lanzamiento preparado para auditoría intensiva previa a `1.0.0`)*.

---

## Acceso en Producción (Railway + Qdrant Cloud)

La plataforma completa se encuentra desplegada y operativa en producción (sin necesidad de levantar servidores locales):

| Servicio | URL Pública | Descripción |
|---|---|---|
| **Aplicación Web (Frontend)** | https://sibila-frontend-production-befe5b45.up.railway.app | Acceso principal para usuarios, incidentes, dashboard analítico, base de conocimiento y asistente IA |
| **API Backend (Health)** | https://sibila-backend-production.up.railway.app/api/v1/health | Verificación de estado y versión del servidor Express 5 |
| **Documentación Swagger** | https://sibila-backend-production.up.railway.app/api/docs | Especificación OpenAPI 3.0 interactiva de los endpoints |
| **Orquestador n8n** | https://sibila-n8n-production.up.railway.app | Flujos productivos de indexación vectorial (Flow 1) y asistencia RAG (Flow 2) |

---

## Ecosistema de 3 Repositorios Hermanos (`sibila-net`)

Sibila Desk opera de forma desacoplada en tres repositorios hermanos conectados en la red Docker externa `sibila-net`:

| Repositorio | Rol en la plataforma | Enlace GitHub | Versión |
|---|---|---|---|
| `sibila-desk-backend` | API REST Express 5, autenticación JWT + RBAC, MySQL 8, analítica SQL real y puente RAG | <https://github.com/Anderson-Oloroso/sibila-desk-backend> | `1.0.0-rc.1` |
| `sibila-desk-frontend` | Interfaz web MPA en Vanilla JS POO, gráficos SVG nativos, temas Ivory/Obsidian y acceso demo por rol | <https://github.com/JakelinMishelQuinoMartinez/sibila-desk-frontend> | `1.0.0-rc.1` |
| `sibila-desk-n8n-rag` | Flujos n8n (`Flow 1` indexación y `Flow 2` asistencia RAG), Qdrant Cloud (`gemini-embedding-001` / `gemini-2.5-flash`) e informes de auditoría | <https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag> | `1.0.1-rc.1` |

### Secuencia recomendada de arranque

1. Clonar los tres repositorios en una carpeta común (`Sibila Desk/`).
2. Crear la red compartida (si no existe): `docker network create sibila-net`.
3. Levantar `sibila-desk-backend` (`sibila-mysql` + `sibila-backend` en puerto `3000`).
4. Levantar `sibila-desk-n8n-rag` (`sibila-n8n` en puerto `5678`) y validar `npm run verify:replica`.
5. Levantar `sibila-desk-frontend` (`sibila-frontend` en puerto `8080`) y abrir <http://localhost:8080/>.

---

## Alcance funcional implementado

- Autenticación JWT, gestión de sesión y selector rápido de **4 cuentas demo por rol** (`index.html`, `pages/login.html`).
- Espacio de inicio con accesos rápidos por rol (`pages/home.html`).
- Gestión y filtrado de incidentes con enlace directo al Asistente IA (`pages/incidents.html`).
- Dashboard analítico con 4 gráficos SVG nativos y KPIs SQL en vivo (`pages/dashboard.html`).
- Base de conocimiento técnico con edición, moderación y auditoría/sincronización Qdrant (`pages/knowledge.html`).
- Asistente IA RAG por incidente con pasos recomendados, fuentes citadas, similitud vectorial, historial y calificación 1-5 estrellas en SVG (`pages/assistant.html`).

---

## Cuentas demo por rol (acceso rápido)

Tanto en `index.html` como en `pages/login.html`, el panel desplegable **"Cuentas demo por rol (acceso rápido)"** permite autocompletar las credenciales de prueba definidas en `sibila-desk-backend/database/dml/seed.sql`:

| Rol | Correo | Contraseña | Área | Alcance principal |
|---|---|---|---|---|
| `ADMIN` | `admin@sibiladesk.local` | `SibilaAdmin2026!` | `IT_SUPPORT` | Administración global, usuarios, catálogos, conocimiento y auditoría |
| `SUPPORT_LEAD` | `lead.support@sibiladesk.local` | `SibilaLead2026!` | `IT_SUPPORT` | Supervisión analítica, asignación de incidentes y verificación de artículos |
| `SUPPORT_TECH` | `tech.software@sibiladesk.local` | `SibilaTech2026!` | `IT_SUPPORT` | Atención de incidentes, uso del Asistente IA RAG y publicación de soluciones |
| `REQUESTER` | `ops.requester1@sibiladesk.local` | `SibilaReq2026!` | `OPERATIONS` | Registro de incidentes propios, seguimiento y calificación de respuestas |

---

## Requisitos y ejecución

- Node.js 20 o posterior para ejecución y pruebas locales.
- Docker y Docker Compose con la red externa `sibila-net`.
- Backend Sibila Desk disponible en `http://localhost:3000/api/v1` por defecto.

### Ejecución local

```powershell
npm start
```

Para cambiar el origen de la API en PowerShell antes de iniciar el servidor:

```powershell
$env:API_BASE_URL = "http://localhost:3000/api/v1"
npm start
```

### Ejecución con Docker (`sibila-net`)

```powershell
docker compose up -d --build
```

El contenedor `sibila-frontend` expone el puerto `8080` y sirve `/runtime-config.js` con la versión leída dinámicamente desde `package.json`.

---

## Pruebas y verificación

Ejecuta las pruebas unitarias con `node --test`:

```powershell
npm test
```

Valida sintaxis de todos los módulos JavaScript antes de abrir un PR:

```powershell
Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

---

## Índice de documentación extra

### Documentación local (`sibila-desk-frontend`)

- Registro de cambios y preparación de release: [CHANGELOG.md](./CHANGELOG.md)
- Trazabilidad de uso de inteligencia artificial: [AI_USAGE.md](./AI_USAGE.md)
- Pruebas del cliente HTTP (`ApiClient`): [tests/api-client.test.js](./tests/api-client.test.js)
- Pruebas de gráficos SVG nativos: [tests/chart-renderer.strategy.test.js](./tests/chart-renderer.strategy.test.js)
- Pruebas de accesibilidad y alto contraste (Ivory / Obsidian): [tests/theme-contrast.test.js](./tests/theme-contrast.test.js)
- Pruebas de integración US-14 y cuentas demo por rol: [tests/us14-and-integration.test.js](./tests/us14-and-integration.test.js)

### Documentación en repositorios hermanos

- Documentación central del Backend, modelo ER SVG y Swagger OpenAPI: <https://github.com/Anderson-Oloroso/sibila-desk-backend/blob/main/README.md>
- Informe de análisis de datos (7 KPIs SQL verificados): <https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/data-analysis-report.md>
- Informe de pruebas funcionales (10 casos obligatorios E2E): <https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/functional-tests-report.md>
- Guion de presentación final: <https://github.com/ixenbrandonestiben-lang/sibila-desk-n8n-rag/blob/main/docs/final-presentation.md>

---

## Arquitectura y convenciones

- Aplicación HTML multipágina; cada vista carga su propio módulo ES desde `js/pages/`.
- `ApiClient` consume únicamente `sibila-desk-backend` (`/api/v1`); nunca existen conexiones directas a MySQL, n8n, Qdrant ni Gemini desde el navegador.
- Renderizado seguro contra XSS mediante `DomSanitizer.setText` / `textContent`.
- Temas de alto contraste Ivory y Obsidian (`css/tokens.css`) con gráficos e iconos SVG nativos, sin Chart.js, sin Canvas y sin Nginx.
- Código, rutas y archivos en inglés; interfaz de usuario, mensajes de error y documentación en español.
- CSP estricto (`script-src 'self'`, `style-src 'self'`): cero scripts o estilos inline; la lógica de cuentas demo reside en `js/pages/login.page.js`.

---

## Flujo GitFlow

- Desarrollo en ramas `feature/*` y `fix/*` integradas en `develop` mediante Pull Request.
- Consolidación de lanzamientos en `release/v*` con fusión hacia `main`, etiqueta anotada (`git tag -a`) y back-merge hacia `develop`.

---

## Enlaces de Acceso Rápido en Producción (Railway)

- **Aplicación Web (Frontend):** https://sibila-frontend-production-befe5b45.up.railway.app
- **API Backend (Health):** https://sibila-backend-production.up.railway.app/api/v1/health
- **Documentación Swagger:** https://sibila-backend-production.up.railway.app/api/docs
- **Orquestador n8n:** https://sibila-n8n-production.up.railway.app
