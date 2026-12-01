# 05 · Arquitectura

## 1. Estilo arquitectónico

SIGED es una **SPA local-first**: toda la lógica y la persistencia viven en el navegador. No existe backend, base de datos remota ni API. Esta decisión responde a la restricción de conectividad del contexto y a la sensibilidad de la información.

```mermaid
flowchart TB
    subgraph Cliente[Navegador del operador]
        UI[React 19 + TypeScript]
        RT[React Router · HashRouter]
        ST[Zustand · notificaciones]
        Q[Dexie React Hooks]
        IDX[MiniSearch · índice en memoria]
        PDF[pdf.js · vista previa]
        DB[(IndexedDB · Dexie)]
        SW[Service Worker · Workbox]
        LS[Almacenamiento de assets]
    end

    UI --> RT
    UI --> ST
    UI --> Q
    Q --> DB
    UI --> IDX
    UI --> PDF
    SW --> LS
    UI -.-> SW
```

## 2. Capas

| Capa | Responsabilidad | Archivos |
|---|---|---|
| **Presentación** | Pantallas, componentes y estilos. | `src/pages/*`, `src/components/*`, `src/index.css` |
| **Dominio / lógica** | Reglas de negocio puras: nombres, búsqueda, CSV, fechas. | `src/lib/filename.ts`, `src/lib/search.ts`, `src/lib/utils.ts` |
| **Persistencia** | Acceso a IndexedDB, auditoría, respaldos, datos semilla. | `src/lib/db.ts`, `src/lib/backup.ts`, `src/lib/seed.ts` |
| **Estado de UI** | Notificaciones efímeras. | `src/store/toast.ts` |
| **Plataforma** | PWA, service worker, despliegue. | `vite.config.ts`, `public/*`, `.github/workflows/*` |

La separación permite probar la lógica de dominio sin navegador ni base de datos.

## 3. Modelo C4

### 3.1 Contexto (C1)

```mermaid
flowchart LR
    OP[Operador / Auditor] -->|usa| SIGED[SIGED]
    SIGED -->|guarda en| LOCAL[(Almacenamiento del navegador)]
    SIGED -->|se sirve desde| GH[GitHub Pages]
```

No hay sistemas externos en tiempo de ejecución. La única dependencia externa es el hosting estático.

### 3.2 Contenedores (C2)

| Contenedor | Tecnología | Responsabilidad |
|---|---|---|
| Aplicación web | React 19 + Vite | Interfaz y lógica. |
| Base de datos local | IndexedDB (Dexie) | Documentos, categorías, auditoría, configuración. |
| Service worker | Workbox (vite-plugin-pwa) | Caché de assets y arranque offline. |
| Índice de búsqueda | MiniSearch | Búsqueda en memoria. |
| Renderizador PDF | pdf.js | Vista previa de documentos. |

### 3.3 Componentes (C3)

```mermaid
flowchart LR
    L[Layout] --> D[Dashboard]
    L --> DOC[Documents]
    L --> FORM[DocumentForm]
    L --> DET[DocumentDetail]
    L --> CAT[Categories]
    L --> TR[Trash]
    L --> AU[Audit]
    L --> SET[Settings]
    L --> H[Help]

    DOC --> IDX[search.ts]
    FORM --> FN[filename.ts]
    FORM --> DB[(db.ts)]
    DET --> PDF[PdfPreview]
    DET --> BK[backup.ts]
    SET --> BK
    SET --> SEED[seed.ts]
    TR --> DB
    AU --> DB
```

## 4. Flujos clave

### 4.1 Registro de un documento

```mermaid
sequenceDiagram
    actor O as Operador
    participant F as DocumentForm
    participant V as Validación
    participant D as Dexie
    participant A as Auditoría

    O->>F: Completa formulario y adjunta archivo
    F->>V: Valida obligatorios y código único
    V-->>F: OK
    F->>F: Normaliza nombre (CODIGO_REMITENTE_FECHA)
    F->>D: documents.add(registro)
    F->>A: logAudit(create)
    F-->>O: Navega al detalle con notificación
```

### 4.2 Búsqueda

```mermaid
sequenceDiagram
    actor O as Operador
    participant P as Documents
    participant M as MiniSearch
    participant D as Dexie

    O->>P: Escribe término
    P->>M: search(term, { prefix, fuzzy })
    M-->>P: IDs ordenados por relevancia
    P->>D: Carga documentos por ID
    P-->>O: Tabla filtrada
```

El índice se reconstruye cuando cambia el conjunto de documentos. Para volúmenes mayores se puede persistir el índice serializado (`MiniSearch.toJSON()`), previsto en el roadmap.

### 4.3 Respaldo

```mermaid
sequenceDiagram
    actor A as Administrador
    participant S as Settings
    participant B as backup.ts
    participant D as Dexie

    A->>S: Descargar respaldo
    S->>B: downloadBackup()
    B->>D: Lee categorías, documentos y auditoría
    B->>B: Serializa blobs a base64
    B-->>A: Descarga siged-respaldo-AAAA-MM-DD.json
    B->>D: settings.lastBackupAt = ahora
```

## 5. Decisiones arquitectónicas (ADR)

| ADR | Decisión |
|---|---|
| [ADR-0001](adr/0001-spa-local-first.md) | SPA local-first sin backend |
| [ADR-0002](adr/0002-metadatos-json.md) | Metadatos en JSON en lugar de columnas |
| [ADR-0003](adr/0003-borrado-logico.md) | Borrado lógico por defecto |
| [ADR-0004](adr/0004-busqueda-cliente.md) | Índice de búsqueda en el cliente |
| [ADR-0005](adr/0005-pdfjs-vista-previa.md) | pdf.js en lugar del visor nativo |

## 6. Atributos de calidad

| Atributo | Táctica |
|---|---|
| **Disponibilidad offline** | Service worker con precache; datos en IndexedDB. |
| **Integridad** | Transacciones Dexie; borrado lógico; validación antes de restaurar. |
| **Rendimiento** | Índice en memoria; importaciones diferidas (pdf.js, jsPDF); división de bundles. |
| **Mantenibilidad** | TypeScript estricto; lógica pura separada; pruebas unitarias y E2E. |
| **Portabilidad** | HashRouter y `base` configurable para GitHub Pages o cualquier hosting estático. |
| **Seguridad** | Sin llamadas de red en tiempo de ejecución; datos confinados al navegador. |

## 7. Despliegue

```mermaid
flowchart LR
    DEV[Desarrollador] -->|push a main| GH[GitHub]
    GH -->|GitHub Actions| CI[CI: typecheck + test + build]
    CI -->|artefacto dist| PAGES[GitHub Pages]
    PAGES -->|HTTPS| USR[Usuario]
```

- `ci.yml`: verifica tipos, ejecuta pruebas unitarias y compila en cada push y pull request.
- `deploy.yml`: publica `dist/` en GitHub Pages cuando la rama `main` pasa las verificaciones.
- `VITE_BASE` permite publicar en una subruta (`/siged/`) o en la raíz.

## 8. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| El usuario borra los datos del navegador | Pérdida total | Respaldo JSON periódico y aviso visible en la interfaz. |
| Cuota de almacenamiento agotada | No se pueden adjuntar archivos | Indicador de uso y mensaje claro; política de archivo por año. |
| Crecimiento del índice en memoria | Búsqueda lenta | Persistir el índice y paginar resultados (roadmap). |
| Compatibilidad de pdf.js con PDFs escaneados | Vista previa vacía | Mensaje de fallback con descarga del original. |
| Ausencia de autenticación | Cualquiera con el equipo accede | Fuera del alcance v1; previsto con roles locales. |
