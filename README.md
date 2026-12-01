# Interfaz web de Sibila Desk

Interfaz web de Sibila Desk, una plataforma de gestión de incidentes TI con analítica basada en datos y asistencia técnica fundamentada en conocimiento verificado.

## Estado

`0.1.0-alpha` — inicialización del repositorio. La aplicación, el servidor estático, Docker y las pruebas se incorporarán en las historias US-07, US-08 y US-09. Este commit inicial solo contiene metadatos y documentación del repositorio.

## Alcance de la interfaz web

La interfaz se implementará como una aplicación web multipágina con HTML semántico, CSS con prioridad para dispositivos móviles (Mobile-First) y módulos de JavaScript ES orientados a objetos. Consumirá la API del servidor mediante un cliente HTTP; no se conectará directamente a MySQL, n8n, Qdrant ni Gemini.

Historias a cargo:

- **US-07:** estructura base, autenticación, servidor estático Node.js y configuración propia de Docker Compose.
- **US-08:** interfaz para crear, consultar y filtrar incidentes.
- **US-09:** panel analítico con gráficos SVG nativos.

## Convenciones

- Código y nombres de archivos en inglés; textos visibles y documentación en español.
- JavaScript organizado en clases y módulos ES.
- HTML y CSS con nombres `kebab-case`; archivos JavaScript con el formato `nombre.tipo.js`.
- Sin emojis, secretos en Git, Chart.js ni Canvas.
- Integrar cambios mediante una solicitud de incorporación (Pull Request) aprobada; no hacer confirmaciones (commits) directas a `main` o `develop`.

## Configuración

Duplica `.env.example` como `.env` cuando el servidor de US-07 esté implementado. Completa únicamente los valores de configuración local; no incluyas credenciales ni claves reales en archivos versionados.

El proyecto aún no define comandos de ejecución. Las instrucciones de instalación, desarrollo y Docker se añadirán al implementar US-07.

## Flujo de trabajo con Git

Las ramas de historia nacen de `develop` y siguen el formato `feature/us-XX-short-slug`. Los mensajes de commit siguen el formato Conventional Commits en inglés, por ejemplo:

```text
feat(frontend): add shared application foundation
```

Consulta `.github/pull_request_template.md` para preparar y revisar las solicitudes de incorporación.
