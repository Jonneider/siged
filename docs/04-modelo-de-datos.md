# 04 · Modelo de datos

## 1. Enfoque

SIGED usa **IndexedDB** a través de **Dexie**. A diferencia de un modelo relacional clásico, los metadatos específicos de cada tipo documental se almacenan en un campo `metadata` de tipo objeto, y el esquema de esos campos se define en la entidad `Category`.

Esta decisión evita migraciones cada vez que la institución crea un nuevo tipo de documento. El costo es que la validación de los metadatos se hace en la capa de aplicación, no en la base de datos. Está documentada en el [ADR-0002](adr/0002-metadatos-json.md).

## 2. Diagrama entidad-relación

```mermaid
erDiagram
    CATEGORY ||--o{ DOCUMENT : clasifica
    DOCUMENT ||--o{ AUDIT_ENTRY : genera
    CATEGORY ||--o{ AUDIT_ENTRY : genera
    SETTING }o..|| SYSTEM : configura

    CATEGORY {
        string id PK
        string name
        string code UK
        string color
        string description
        json fields
        datetime createdAt
    }

    DOCUMENT {
        string id PK
        string code UK
        string title
        string categoryId FK
        date documentDate
        string sender
        string[] tags
        json metadata
        string fileName
        string originalName
        string mimeType
        number size
        blob blob
        string status
        datetime createdAt
        datetime updatedAt
        datetime deletedAt
        string createdBy
    }

    AUDIT_ENTRY {
        string id PK
        datetime at
        string actor
        string action
        string entity
        string entityId
        string detail
    }

    SETTING {
        string key PK
        string value
    }
```

## 3. Diccionario de datos

### 3.1 `categories`

| Campo | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | string (PK) | No | Identificador estable, p. ej. `cat-oficios`. |
| `name` | string | No | Nombre visible de la categoría. |
| `code` | string | No | Prefijo de tres letras usado en los códigos (`OFI`, `DEN`…). |
| `color` | string | No | Color hex para la interfaz. |
| `description` | string | No | Propósito de la categoría. |
| `fields` | `CategoryField[]` | No | Esquema de metadatos. |
| `createdAt` | ISO string | No | Fecha de creación. |

### 3.2 `CategoryField`

| Campo | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | string | No | Identificador del campo dentro de la categoría. |
| `key` | string | No | Clave usada en `document.metadata`. |
| `label` | string | No | Etiqueta visible. |
| `type` | `text \| textarea \| date \| number \| select` | No | Tipo de control. |
| `required` | boolean | No | Si es obligatorio. |
| `placeholder` | string | Sí | Texto de ayuda. |
| `options` | string[] | Sí | Opciones para `select`. |

### 3.3 `documents`

| Campo | Tipo | Nulo | Índice | Descripción |
|---|---|---|---|---|
| `id` | string (PK) | No | Sí | Identificador único. |
| `code` | string | No | Sí | Código documental; único entre activos (RN-02). |
| `title` | string | No | Sí | Título descriptivo. |
| `categoryId` | string (FK) | No | Sí | Referencia a `categories.id`. |
| `documentDate` | `YYYY-MM-DD` | No | Sí | Fecha del documento. |
| `sender` | string | No | — | Remitente o unidad emisora. |
| `tags` | string[] | No | Multi-entry | Etiquetas libres. |
| `metadata` | `Record<string,string>` | No | — | Valores del esquema dinámico. |
| `fileName` | string | No | — | Nombre normalizado. |
| `originalName` | string | No | — | Nombre original del archivo. |
| `mimeType` | string | No | — | Tipo MIME. |
| `size` | number | No | — | Tamaño en bytes. |
| `blob` | Blob | Sí | — | Contenido del archivo. |
| `status` | `active \| deleted` | No | Sí | Estado lógico. |
| `createdAt` | ISO string | No | Sí | Alta. |
| `updatedAt` | ISO string | No | Sí | Última modificación. |
| `deletedAt` | ISO string | Sí | — | Fecha de borrado lógico. |
| `createdBy` | string | No | — | Operador que lo registró. |

### 3.4 `audit`

| Campo | Tipo | Nulo | Descripción |
|---|---|---|---|
| `id` | string (PK) | No | UUID del evento. |
| `at` | ISO string | No | Fecha y hora. |
| `actor` | string | No | Operador responsable. |
| `action` | enum | No | `create`, `update`, `soft_delete`, `restore`, `purge`, `import`, `export`, `seed`, `reset`, `category_create`, `category_update`, `category_delete`. |
| `entity` | enum | No | `document`, `category`, `system`. |
| `entityId` | string | No | Identificador afectado. |
| `detail` | string | No | Descripción legible del evento. |

### 3.5 `settings`

| Campo | Tipo | Descripción |
|---|---|---|
| `key` | string (PK) | Clave de configuración. |
| `value` | string | Valor serializado. |

Claves usadas: `institution`, `operator`, `seededAt`, `lastBackupAt`.

## 4. Definición de índices (Dexie)

```ts
this.version(1).stores({
  documents:
    'id, code, title, categoryId, status, documentDate, createdAt, updatedAt, *tags',
  categories: 'id, name, code',
  audit: 'id, at, action, entity, entityId',
  settings: 'key',
})
```

- Los índices permiten filtrar por categoría y estado sin recorrer toda la tabla.
- `*tags` es un índice multi-entry: una etiqueta apunta a todos los documentos que la usan.
- `blob` no se indexa por tamaño; se accede por clave primaria.

## 5. Integridad referencial

IndexedDB no impone claves foráneas. La integridad se garantiza en la capa de aplicación:

| Regla | Implementación |
|---|---|
| Un documento requiere categoría existente | El formulario solo ofrece categorías cargadas; al guardar se verifica que exista. |
| No eliminar categorías en uso | `Categories.tsx` cuenta los documentos por `categoryId` y bloquea la acción. |
| Código único entre activos | `DocumentForm.tsx` consulta por `code` y `status = active` antes de guardar. |
| Borrado lógico consistente | `deletedAt` se asigna junto con `status = deleted` en la misma transacción. |

## 6. Formato del respaldo

```json
{
  "format": "siged-backup",
  "version": 1,
  "exportedAt": "2026-11-30T12:00:00.000Z",
  "institution": "Institución de Demostración",
  "operator": "Operador Demo",
  "categories": [ /* Category[] */ ],
  "documents": [ /* DocRecord[] con blob en base64 */ ],
  "audit": [ /* AuditEntry[] */ ]
}
```

La restauración valida `format`, `version` y la presencia de los arreglos antes de escribir. Un respaldo inválido se rechaza sin tocar la base (RNF-08).

## 7. Volumen y crecimiento

| Entidad | Estimación piloto | Límite práctico |
|---|---|---|
| Documentos | 5 000 – 20 000 | ~50 000 con índice en memoria |
| Categorías | 6 – 20 | Sin límite práctico |
| Eventos de auditoría | 1 por operación | Crecimiento lineal; se puede archivar por año |
| Tamaño de archivos | 0.2 – 5 MB | Depende de la cuota del navegador (habitualmente cientos de MB a varios GB) |
