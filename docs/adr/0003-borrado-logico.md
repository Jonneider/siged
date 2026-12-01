# ADR-0003 · Borrado lógico por defecto

- **Estado:** aceptado
- **Fecha:** 2026-11-30
- **Contexto:** Los documentos de archivo tienen valor administrativo y probatorio. Un borrado accidental puede ser irreversible e incluso tener consecuencias legales.

## Decisión

Toda eliminación de un documento es **lógica**: se marca `status = deleted` y se registra `deletedAt`, conservando el archivo y los metadatos. La eliminación física solo se permite desde la papelera, con confirmación explícita, y queda auditada.

## Alternativas consideradas

| Alternativa | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| Borrado físico directo | Simple, libera espacio | Pérdida irreversible; sin trazabilidad | Rechazada |
| Borrado lógico sin purga | Máxima seguridad | Crecimiento indefinido | Parcial |
| Borrado lógico + purga explícita | Seguridad y control del espacio | Requiere dos pasos | **Aceptada** |

## Consecuencias

**Positivas**

- Un error se corrige restaurando el documento.
- La auditoría conserva el historial completo.
- El operador decide cuándo liberar espacio.

**Negativas**

- La base crece con documentos eliminados.
- Las consultas deben filtrar por estado.
- El código de un documento eliminado sigue reservado hasta la purga.

## Mitigaciones

- Filtro por estado en el inventario.
- Papelera con acción de purga y confirmación.
- Índice por `status` para consultas eficientes.
