# Interfaz web de Sibila Desk

Interfaz web multipágina (MPA) 100% POO en JavaScript nativo (ES Modules) para gestionar incidentes TI, consultar analítica SQL en vivo, administrar la base de conocimiento y operar el Asistente IA RAG conectado a `sibila-desk-backend`.

## Estado

Versión en desarrollo sobre `0.1.0-alpha` con alcance completo de UI para **US-07**, **US-08**, **US-09** y **US-14**:

- Autenticación JWT y gestión de sesión (`index.html`, `pages/login.html`).
- Espacio de inicio con accesos rápidos por rol (`pages/home.html`).
- Gestión y filtrado de incidentes con enlace directo al Asistente IA (`pages/incidents.html`).
- Dashboard analítico con 4 gráficos SVG nativos y KPIs en vivo (`pages/dashboard.html`).
- Base de conocimiento técnico con edición, moderación y auditoría/sincronización Qdrant (`pages/knowledge.html`).
- Asistente IA RAG estilo chat conversacional (`pages/assistant.html`) con saludo de Sibila, visibilidad del System Prompt oficial, acceso directo a ficha técnica (`Ver ficha técnica` / `/ficha`), búsqueda directa (`/buscar`), historial y calificación 1-5 estrellas en SVG.

## Requisitos

- Node.js 20 o posterior para ejecución y pruebas locales.
- Docker y Docker Compose con la red externa `sibila-net` creada para sincronización con `sibila-desk-backend`, `sibila-mysql` y `sibila-desk-n8n-rag`.
- Backend Sibila Desk disponible en `http://localhost:3000/api/v1` por defecto.

## Ejecución local

Desde la raíz de este repositorio:

```powershell
npm start
```

Abre <http://localhost:8080/>. Para cambiar el origen de la API en PowerShell, define la variable antes de iniciar el servidor:

```powershell
$env:API_BASE_URL = "http://localhost:3000/api/v1"
npm start
```

## Ejecución con Docker (red compartida `sibila-net`)

Asegúrate de que exista la red externa compartida (creada al levantar `sibila-desk-backend` o con `docker network create sibila-net`):

```powershell
docker compose up -d --build
```

El contenedor `sibila-frontend` queda conectado a `sibila-net` exponiendo el puerto `8080`.

## Pruebas y verificación

Ejecuta las pruebas unitarias con `node --test`:

```powershell
npm test
```

Valida sintaxis de todos los módulos JavaScript antes de abrir un PR:

```powershell
Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Arquitectura y convenciones

- Aplicación HTML multipágina; cada página carga su propio módulo ES desde `js/pages/`.
- `ApiClient` consume únicamente `sibila-desk-backend` (`/api/v1`); nunca hay conexiones directas a MySQL, n8n, Qdrant ni Gemini desde el navegador.
- Renderizado seguro contra XSS mediante `DomSanitizer.setText` / `textContent`.
- Temas Ivory y Obsidian (`css/tokens.css`) con gráficos e iconos SVG nativos, sin Chart.js, sin Canvas y sin Nginx.
- Código, rutas y archivos en inglés; interfaz de usuario, mensajes de error y documentación en español.
- No versionar secretos; el archivo `/runtime-config.js` y `js/config/app.config.js` solo exponen valores públicos (`apiBaseUrl`, `appVersion`).

## Flujo de trabajo

Las ramas nacen de `develop` (`feature/us-XX-short-slug`) y se integran mediante Pull Request aprobado siguiendo `.github/pull_request_template.md` y Conventional Commits en inglés.
