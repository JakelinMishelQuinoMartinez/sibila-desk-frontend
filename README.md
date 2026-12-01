# Interfaz web de Sibila Desk

Interfaz web multipágina para gestionar incidentes y consultar analítica de
soporte basada en los datos del backend de Sibila Desk.

## Estado

Versión preliminar `0.1.0-alpha`. La interfaz incluye autenticación, administración de incidentes y un dashboard analítico SVG. Para usar las funciones de la aplicación se requiere que el backend y su base de datos estén disponibles. La asistencia RAG depende además de n8n y Qdrant; el frontend no se conecta directamente a esos servicios.

## Requisitos

- Node.js 20 o posterior para ejecución local.
- Docker y Docker Compose para ejecución en contenedor.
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

La aplicación puede mostrar las páginas sin el backend, pero el inicio de sesión, los incidentes y los indicadores analíticos necesitan una API activa.

## Ejecución con Docker

```powershell
docker compose up --build
```

Abre <http://localhost:8080/>. El valor predeterminado de `API_BASE_URL` apunta al puerto publicado del backend en la máquina local. En otros entornos, configúralo con la URL accesible desde el navegador y permite el origen del frontend en la configuración CORS del backend.

## Pruebas

Ejecuta las pruebas automatizadas disponibles con:

```powershell
npm test
```

Las pruebas unitarias no sustituyen la validación de integración con el backend. Para US-09, contrasta los resultados de la API con las consultas de `database/dql/analytics.sql` usando los mismos filtros.

## Arquitectura y convenciones

- Aplicación HTML multipágina; cada página carga su propio módulo ES.
- El cliente HTTP del frontend consume únicamente la API del backend.
- La lógica de interfaz se organiza en clases y módulos JavaScript.
- Los gráficos se dibujan con SVG nativo, sin Chart.js ni Canvas.
- Código, rutas y nombres de archivos en inglés; textos visibles en español.
- No guardar credenciales, claves ni tokens en el repositorio. El frontend no debe contener credenciales de MySQL, n8n, Gemini ni Qdrant.

## Flujo de trabajo

Las ramas de historia nacen de `develop` y siguen el formato `feature/us-XX-short-slug`. Integra cambios mediante Pull Request aprobado; no hagas commits directos a `main` o `develop`. Los mensajes de commit siguen Conventional Commits en inglés, por ejemplo:

```text
fix(api): bind fetch to global context
```

Consulta `.github/pull_request_template.md` para preparar y revisar las solicitudes de incorporación.
