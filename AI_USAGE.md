# AI_USAGE — Registro de tutoría técnica y trazabilidad de uso de IA

> **Proyecto:** Sibila Desk — Plataforma de Gestión de Incidentes TI, Analítica SQL Real y Asistencia Técnica RAG  
> **Repositorio:** `sibila-desk-frontend`  
> **Versión SemVer:** `0.1.0-alpha` *(actualizar en cada hito acordado por el equipo)*  
> **Responsable:** Dev 2  
> **Última actualización:** `2026-12-01`

---

## 1. Enfoque de uso de inteligencia artificial

La inteligencia artificial se utilizó como apoyo para revisar la documentación de arquitectura y convenciones del proyecto, revisar los metadatos iniciales del repositorio y redactar esta bitácora. El apoyo no sustituye las decisiones técnicas, la implementación, la revisión por pares ni las ruebas que debe realizar el equipo.

Al momento de esta actualización, el repositorio contiene únicamente archivos de configuración y documentación inicial. No se ha implementado ni validado la aplicación frontend.

---

## 2. Herramienta y alcance de la asistencia

| Herramienta | Apoyo recibido | Etapa | Trabajo que sigue a cargo del equipo |
|---|---|---|---|
| Asistente de IA Copilot | Revisión de los documentos de Sibila Desk; y ajuste al español de README, changelog, metadatos y registro de uso; orientación sobre la plantilla de PR | Inicialización del repositorio y documentación de US-07 | Confirmar decisiones, implementar y probar el frontend, revisar los cambios y aprobar su integración |

---

## 3. Participación por etapa

| Etapa | Hito SemVer | Asistencia de IA | Verificación registrada |
|---|---|---|---|
| Inicialización del repositorio | `v0.1.0-alpha` | Preparación de documentación y archivos de metadatos; contraste con los marcos técnico, GitFlow e identidad visual | Se comprobó que `package.json` se puede leer como JSON y que declara `sibila-desk-frontend`, `0.1.0-alpha` y Node.js `>=20`. La revisión y aceptación por Dev 2 y el equipo siguen pendientes. |

---

## 4. Archivos y componentes asistidos — Dev 2

| Archivo o componente | Apoyo recibido | Verificación realizada | Referencia Git |
|---|---|---|---|
| `README.md`, `CHANGELOG.md`, `AI_USAGE.md`, `package.json`, `.gitignore`, `.env.example`, `LICENSE` | Preparación de documentación y metadatos para la inicialización `0.1.0-alpha`, sin incluir implementación de la aplicación | Lectura del JSON de `package.json` y revisión del contenido de los archivos. La aprobación humana y la revisión de secretos antes del primer push están pendientes. | Sin commit ni PR todavía |
| `.github/pull_request_template.md` | Adaptación de los textos de la plantilla al español, conservando nombres de ramas, historias e identificadores técnicos | Lectura de la plantilla; validación por el equipo pendiente | Sin commit ni PR todavía |

---

## 5. Criterios técnicos de referencia

Las siguientes decisiones proceden de los marcos técnicos del proyecto. Son requisitos para la implementación y no afirmaciones de que ya estén construidos
o comprobados:

| Criterio | Aplicación prevista |
|---|---|
| Aplicación multipágina | HTML semántico con `index.html` en la raíz y páginas independientes dentro de `pages/` |
| Frontera con el backend | El frontend consume la API mediante un cliente HTTP; no se conecta directamente a MySQL, n8n, Qdrant ni Gemini |
| Servidor y configuración | Servidor estático Node.js con lista permitida de rutas y configuración pública sin credenciales |
| Interfaz | CSS Mobile-First, temas Ivory/Obsidian, accesibilidad y textos visibles en español |
| Dashboard | Gráficos SVG nativos; no usar Chart.js ni Canvas |
| Seguridad y colaboración | No versionar secretos; integrar cambios mediante PR revisado, sin commits directos a `main` o `develop` |

---

## 6. Verificación pendiente antes de integrar y publicar

- [ ] Dev 2 y el equipo revisaron y aceptaron los archivos iniciales.
- [ ] Se confirmó que `.env` está excluido de Git y que no hay credenciales en el diff.
- [ ] US-07 arranca localmente y en Docker; se verificaron la lista permitida de rutas y las cabeceras de seguridad.
- [ ] Login, sesión y expiración se probaron contra el backend integrado.
- [ ] US-08 se probó con los contratos reales de incidentes y catálogos, incluidos filtros y permisos.
- [ ] US-09 se contrastó con la API y las consultas SQL; se probaron los gráficos SVG, filtros y temas.
- [ ] Cada historia se integró mediante un PR aprobado y sus pruebas quedaron documentadas.
- [ ] La versión de este archivo coincide con el hito SemVer acordado para el release.
