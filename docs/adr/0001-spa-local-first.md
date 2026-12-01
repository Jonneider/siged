# ADR-0001 · SPA local-first sin backend

- **Estado:** aceptado
- **Fecha:** 2026-11-30
- **Contexto:** SIGED se concibe para un archivo institucional con conectividad inestable o inexistente y con información sensible que no debe salir del equipo.

## Decisión

Construir una aplicación de una sola página (SPA) que ejecute toda la lógica y la persistencia en el navegador, usando IndexedDB como base de datos y sin backend ni API remota.

## Alternativas consideradas

| Alternativa | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| Cliente-servidor tradicional (Node + PostgreSQL) | Multiusuario, sincronización | Requiere servidor, red estable y administración | Rechazada |
| PocketBase local (usado en la práctica real) | Backend listo, SQLite | Requiere ejecutar un binario y un equipo servidor | Rechazada para la demo web |
| SPA local-first (IndexedDB) | Cero infraestructura, offline real, datos confinados | Sin multiusuario nativo; cuota del navegador | **Aceptada** |

## Consecuencias

**Positivas**

- Funciona sin internet y sin servidor.
- No hay superficie de ataque de red ni costos de hosting.
- Despliegue estático trivial (GitHub Pages).

**Negativas**

- No hay colaboración simultánea entre equipos.
- La pérdida de datos del navegador exige disciplina de respaldo.
- La cuota de almacenamiento limita el volumen de archivos.

## Mitigaciones

- Respaldo JSON completo y restauración validada.
- Aviso visible sobre el almacenamiento local.
- Roadmap: sincronización opcional con PocketBase para despliegues en red local.
