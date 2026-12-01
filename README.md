# SIGED — Sistema Integral de Gestión Documental

**Caso de estudio de Análisis y Diseño de Sistemas: digitalización, metadatos dinámicos y persistencia offline para un archivo institucional.**

[![CI](https://github.com/Jonneider/siged/actions/workflows/ci.yml/badge.svg)](https://github.com/Jonneider/siged/actions/workflows/ci.yml)
[![Deploy](https://github.com/Jonneider/siged/actions/workflows/deploy.yml/badge.svg)](https://github.com/Jonneider/siged/actions/workflows/deploy.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PWA](https://img.shields.io/badge/PWA-offline--first-5a0fc8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

**Demo en vivo:** [jonneider.github.io/siged](https://jonneider.github.io/siged/)

![Panel de control de SIGED](docs/screenshots/dashboard.png)

---

## El problema

Un departamento de archivo institucional gestiona miles de expedientes en papel. Encontrar un oficio puede tomar **horas**, no existe respaldo digital, el préstamo de documentos se registra a mano y la conectividad es inestable. El riesgo no es solo operativo: hay información sensible que debe conservarse íntegra por años.

SIGED resuelve el núcleo del problema con una aplicación **offline-first** que digitaliza el registro documental, indexa los metadatos y garantiza que ningún registro se pierda por error.

> Este repositorio es un caso de estudio inspirado en una práctica profesional real en el archivo de una institución pública. Los datos incluidos son ficticios y se generan automáticamente.

## Qué demuestra

No es un CRUD con estilos bonitos. El repositorio incluye el **proceso completo de análisis y diseño**:

| Entregable | Dónde |
|---|---|
| Visión, alcance e interesados | [`docs/01-vision-y-alcance.md`](docs/01-vision-y-alcance.md) |
| Requerimientos funcionales y no funcionales (IEEE 830) | [`docs/02-requerimientos.md`](docs/02-requerimientos.md) |
| Casos de uso con flujos y excepciones | [`docs/03-casos-de-uso.md`](docs/03-casos-de-uso.md) |
| Modelo entidad-relación y diccionario de datos | [`docs/04-modelo-de-datos.md`](docs/04-modelo-de-datos.md) |
| Arquitectura, C4 y ADRs | [`docs/05-arquitectura.md`](docs/05-arquitectura.md) |
| Procesos AS-IS / TO-BE (BPMN) | [`docs/06-procesos-bpmn.md`](docs/06-procesos-bpmn.md) |
| Matriz de trazabilidad | [`docs/07-matriz-trazabilidad.md`](docs/07-matriz-trazabilidad.md) |
| Plan y resultados de pruebas | [`docs/08-plan-de-pruebas.md`](docs/08-plan-de-pruebas.md) |
| Manual de usuario | [`docs/09-manual-de-usuario.md`](docs/09-manual-de-usuario.md) |
| Análisis de impacto y ROI | [`docs/10-analisis-de-impacto.md`](docs/10-analisis-de-impacto.md) |

## Funcionalidades

**Gestión documental**
- Registro de documentos con archivo adjunto (PDF, imágenes, Excel, Word).
- **Metadatos dinámicos**: cada categoría define sus propios campos (texto, fecha, número, lista) sin tocar el código.
- Renombrado automático con el patrón `CODIGO_REMITENTE_FECHA.ext`.
- Vista previa real de PDF renderizada con pdf.js.
- Etiquetas, filtros por categoría, estado y ordenamiento.

**Control y trazabilidad**
- **Borrado lógico** con papelera y restauración.
- Auditoría inmutable de altas, ediciones, borrados, restauraciones, importaciones y exportaciones.
- Bloqueo de eliminación de categorías con documentos asociados.

**Persistencia offline**
- Datos y archivos en IndexedDB: funciona sin internet.
- PWA instalable con service worker y caché de assets.
- Respaldo completo en JSON (metadatos + archivos + auditoría) y restauración.
- Exportación del inventario a CSV.

**Búsqueda**
- Índice en memoria con [MiniSearch](https://github.com/lucaong/minisearch): prefijos, tolerancia a errores y prioridad por código/título.
- Búsqueda sobre código, título, remitente, etiquetas y **todos** los metadatos.

## Stack

| Capa | Tecnología |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS 4, Lucide |
| Estado y datos | Dexie 4 (IndexedDB), Zustand, MiniSearch |
| Documentos | pdf.js, jsPDF (datos de demostración) |
| Build | Vite, vite-plugin-pwa |
| Calidad | Vitest + Testing Library, Playwright, GitHub Actions |
| Despliegue | GitHub Pages (estático) |

## Arquitectura

```mermaid
flowchart LR
    U[Operador / Auditor] -->|HTTPS| SPA[SPA React + TypeScript]
    SPA --> R[React Router]
    SPA --> Q[Consultas reactivas<br/>dexie-react-hooks]
    Q --> DB[(IndexedDB<br/>Dexie)]
    SPA --> IDX[Índice MiniSearch<br/>en memoria]
    SPA --> PDF[pdf.js<br/>vista previa]
    DB --> BK[Respaldo JSON]
    SPA -.-> SW[Service Worker<br/>caché offline]
```

La aplicación es **local-first**: no hay servidor ni base de datos remota. Esa decisión es deliberada y responde a la restricción de conectividad del contexto; está documentada en el [ADR-0001](docs/adr/0001-spa-local-first.md).

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev      # http://localhost:5173
```

La primera vez se cargan **21 documentos de demostración** en 6 categorías, con PDFs generados automáticamente.

```bash
npm run build    # compilación de producción
npm run preview  # sirve dist/
npm test         # 18 pruebas unitarias
npm run e2e      # 3 pruebas end-to-end (requiere npx playwright install chromium)
```

## Capturas

| Documentos | Detalle |
|---|---|
| ![Inventario](docs/screenshots/docs.png) | ![Detalle](docs/screenshots/detail.png) |

| Categorías | Formulario |
|---|---|
| ![Categorías](docs/screenshots/categories.png) | ![Formulario](docs/screenshots/form.png) |

| Papelera | Auditoría |
|---|---|
| ![Papelera](docs/screenshots/trash.png) | ![Auditoría](docs/screenshots/audit.png) |

## Estructura

```
siged/
├── docs/                  # Análisis, diseño, pruebas y ADRs
│   ├── adr/
│   └── screenshots/
├── e2e/                   # Pruebas Playwright
├── public/                # Iconos, favicon, robots
├── src/
│   ├── components/        # Layout, UI, FileDrop, PdfPreview
│   ├── lib/               # db, tipos, búsqueda, respaldos, seed
│   ├── pages/             # Dashboard, Documentos, Categorías...
│   ├── store/             # Notificaciones
│   └── test/
└── .github/workflows/     # CI y despliegue a Pages
```

## Decisiones de diseño destacadas

1. **Metadatos en JSON, no en columnas.** Un archivo policial y un acta no comparten campos; un esquema rígido obligaría a migraciones constantes. Ver [ADR-0002](docs/adr/0002-metadatos-json.md).
2. **Borrado lógico por defecto.** En un archivo con valor probatorio, eliminar es la última opción. Ver [ADR-0003](docs/adr/0003-borrado-logico.md).
3. **Búsqueda en el cliente.** 20 000 registros caben en memoria y evitan un backend; el índice se reconstruye al cargar. Ver [ADR-0004](docs/adr/0004-busqueda-cliente.md).
4. **pdf.js en lugar del visor nativo.** El visor embebido del navegador no está disponible en todos los contextos; pdf.js garantiza la vista previa. Se carga de forma diferida.

## Roadmap

- [ ] Autenticación local con roles (operador / auditor).
- [ ] Firma digital y verificación de integridad (hash SHA-256 por archivo).
- [ ] OCR para PDFs escaneados.
- [ ] Sincronización opcional con PocketBase para despliegues con red local.
- [ ] Reportes exportables en PDF.

## Autor

**Jonneider Almeida** — TSU en Análisis y Diseño de Sistemas (UNEFA).
Analista y desarrollador de software enfocado en automatización de procesos y sistemas offline-first.

- GitHub: [@Jonneider](https://github.com/Jonneider)
- Correo: [Jonneidera@gmail.com](mailto:Jonneidera@gmail.com)

## Licencia

MIT © 2026 Jonneider Almeida. Consulta [LICENSE](LICENSE).
