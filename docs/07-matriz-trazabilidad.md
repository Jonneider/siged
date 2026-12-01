# 07 · Matriz de trazabilidad

Vincula cada requerimiento con su caso de uso, su implementación y su prueba. Permite responder: *¿está construido?, ¿está probado?, ¿dónde?*

## 1. Requerimientos → Casos de uso → Código → Prueba

| Req. | Caso de uso | Implementación | Prueba |
|---|---|---|---|
| RF-01 | CU-01 | `pages/DocumentForm.tsx`, `lib/db.ts` | E2E `smoke.spec.ts` › registra un documento |
| RF-02 | CU-01, CU-03 | `pages/DocumentForm.tsx` (validación de código) | Manual + E2E |
| RF-03 | CU-01 | `lib/filename.ts` (`buildFileName`) | Unit `filename.test.ts` |
| RF-04 | CU-03 | `pages/DocumentForm.tsx` | Manual |
| RF-05 | CU-02 | `components/PdfPreview.tsx`, `pages/DocumentDetail.tsx` | Manual |
| RF-06 | CU-02 | `pages/DocumentDetail.tsx` (`download`) | Manual |
| RF-07 | CU-02 | `pages/Documents.tsx` (filtros) | E2E + manual |
| RF-08 | CU-02 | `lib/search.ts`, `pages/Documents.tsx` | Unit `search.test.ts`, E2E búsqueda |
| RF-09 | CU-07 | `pages/Categories.tsx` | Manual |
| RF-10 | CU-07 | `pages/Categories.tsx`, `lib/types.ts` | Manual |
| RF-11 | CU-01, CU-07 | `pages/DocumentForm.tsx` (render dinámico) | E2E |
| RF-12 | CU-07 | `pages/Categories.tsx` (bloqueo) | Manual |
| RF-13 | CU-07 | `pages/Categories.tsx` | Manual |
| RF-14 | CU-04 | `pages/DocumentDetail.tsx`, `lib/db.ts` | Manual |
| RF-15 | CU-05 | `pages/Trash.tsx` | Manual |
| RF-16 | CU-06 | `pages/Trash.tsx` | Manual |
| RF-17 | CU-04…CU-09 | `lib/db.ts` (`logAudit`) | Manual |
| RF-18 | CU-12 | `pages/Audit.tsx` | Manual |
| RF-19 | CU-01 | `lib/db.ts` (Dexie) | E2E (persistencia entre navegaciones) |
| RF-20 | CU-02 | `vite.config.ts` (PWA), `lib/db.ts` | Manual offline |
| RF-21 | CU-09 | `lib/backup.ts` (`downloadBackup`) | Manual |
| RF-22 | CU-09 | `lib/backup.ts` (`importBackup`) | Manual + validación |
| RF-23 | CU-11 | `lib/backup.ts`, `pages/Documents.tsx` | Unit `utils.test.ts` (CSV) |
| RF-24 | CU-08 | `pages/Settings.tsx` | Manual |
| RF-25 | — | `lib/seed.ts` (`resetDemoData`) | Manual |
| RF-26 | CU-10 | `pages/Dashboard.tsx` | E2E `smoke.spec.ts` › panel |
| RF-27 | CU-10 | `pages/Dashboard.tsx` | Manual |
| RF-28 | — | `pages/Help.tsx` | Manual |
| RF-29 | — | `vite.config.ts` (PWA) | Manual (instalación) |

## 2. Requerimientos no funcionales → Verificación

| Req. | Verificación | Evidencia |
|---|---|---|
| RNF-01 | Prueba de rendimiento con 20 000 registros | `08-plan-de-pruebas.md` §5 |
| RNF-02 | Lighthouse con throttling | Captura en `docs/` |
| RNF-03 | Revisión de confirmaciones | `ConfirmDialog` en UI |
| RNF-04 | axe DevTools + revisión manual | Sin violaciones críticas |
| RNF-05 | Matriz de navegadores | Chrome, Edge, Firefox |
| RNF-06 | Exportar en un navegador, importar en otro | Prueba manual documentada |
| RNF-07 | Pestaña Network sin peticiones externas | Inspección |
| RNF-08 | Importar JSON corrupto | `importBackup` rechaza |
| RNF-09 | `npm run typecheck` | CI verde |
| RNF-10 | `npm test` | 18 pruebas |
| RNF-11 | Arquitectura sin backend | `05-arquitectura.md` |
| RNF-12 | Crear categoría nueva sin migración | Manual |
| RNF-13 | ADRs 0001–0005 | `docs/adr/` |
| RNF-14 | Formatos `es-VE` | `lib/utils.ts` |

## 3. Cobertura de pruebas por módulo

| Módulo | Tipo | Casos |
|---|---|---|
| `lib/filename.ts` | Unitario | slugify, sanitizeCode, buildFileName, suggestCode |
| `lib/search.ts` | Unitario | consulta vacía, título, código, metadatos |
| `lib/utils.ts` | Unitario | formatBytes, toCSV, initials |
| Flujo de registro | E2E | alta completa con archivo |
| Búsqueda | E2E | búsqueda por palabra clave |
| Panel | E2E | indicadores visibles |

## 4. Requerimientos fuera de alcance

| Requerimiento potencial | Motivo de exclusión | Registro |
|---|---|---|
| Autenticación con roles | v1 mono-operador; se planifica con roles locales | Roadmap |
| Sincronización multidispositivo | Requiere backend; contradice el enfoque offline | Roadmap |
| Firma electrónica certificada | Requiere infraestructura PKI externa | Roadmap |
| OCR de escaneos | Dependencia pesada; se evalúa en v2 | Roadmap |
