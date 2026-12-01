# ADR-0002 · Metadatos en JSON en lugar de columnas

- **Estado:** aceptado
- **Fecha:** 2026-11-30
- **Contexto:** Una institución maneja oficios, denuncias, expedientes, actas, informes y correspondencia. Cada tipo tiene campos distintos y esos campos cambian con el tiempo.

## Decisión

Modelar los campos específicos de cada tipo documental como un esquema declarativo en la entidad `Category` (`fields: CategoryField[]`) y almacenar sus valores en `document.metadata` como un objeto `Record<string, string>`. El formulario se genera dinámicamente a partir del esquema.

## Alternativas consideradas

| Alternativa | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| Tabla por tipo documental | Tipado fuerte en base de datos | Migraciones por cada tipo nuevo; muchas tablas | Rechazada |
| Tabla EAV (entidad-atributo-valor) | Flexible | Consultas complejas, sin tipado, difícil de indexar | Rechazada |
| JSON en una columna/objeto | Flexible, sin migraciones, formularios dinámicos | Validación en aplicación; menos consultable en SQL | **Aceptada** |

## Consecuencias

**Positivas**

- Crear un tipo de documento nuevo no requiere cambios de código ni migraciones.
- El formulario y el detalle se adaptan solos.
- El respaldo es autocontenido: incluye el esquema.

**Negativas**

- La integridad de los metadatos depende de la validación en la aplicación.
- Las consultas por metadato requieren indexación propia (MiniSearch).
- Cambiar la clave de un campo puede dejar valores huérfanos.

## Mitigaciones

- Validación de campos obligatorios antes de guardar.
- El editor de categorías advierte sobre campos en uso.
- Los metadatos se incluyen en el índice de búsqueda.
