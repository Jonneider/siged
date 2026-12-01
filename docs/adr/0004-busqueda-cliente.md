# ADR-0004 · Índice de búsqueda en el cliente

- **Estado:** aceptado
- **Fecha:** 2026-11-30
- **Contexto:** La búsqueda debe cubrir código, título, remitente, etiquetas y todos los metadatos dinámicos, con coincidencias parciales y tolerancia a errores, sobre hasta ~20 000 documentos.

## Decisión

Usar **MiniSearch** para construir un índice en memoria al cargar los documentos. La búsqueda devuelve identificadores ordenados por relevancia y la vista carga los registros desde Dexie.

## Alternativas consideradas

| Alternativa | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| `Array.filter` lineal | Sin dependencias | Lento a partir de miles de registros; sin relevancia | Rechazada |
| FTS de SQLite (servidor) | Potente | Requiere backend | Rechazada |
| MiniSearch en memoria | Rápido, prefijos, fuzzy, sin servidor | Reconstrucción al cargar; memoria | **Aceptada** |
| Índice persistido en IndexedDB | Arranque más rápido | Complejidad de sincronización | Roadmap |

## Consecuencias

**Positivas**

- Búsqueda en decenas de milisegundos.
- Relevancia configurable (código y título pesan más).
- Sin infraestructura adicional.

**Negativas**

- El índice se reconstruye en cada carga.
- Consume memoria proporcional al número de documentos.
- Los metadatos deben aplanarse antes de indexar.

## Mitigaciones

- Construcción diferida tras el primer render.
- Ponderación de campos (`boost`).
- Roadmap: serializar el índice con `toJSON()` y rehidratarlo.
