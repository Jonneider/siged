# ADR-0005 · pdf.js en lugar del visor nativo

- **Estado:** aceptado
- **Fecha:** 2026-11-30
- **Contexto:** Se requiere vista previa de los documentos PDF dentro del detalle, en un contexto de SPA con HashRouter y posible ejecución como PWA instalada.

## Decisión

Renderizar la primera página del PDF en un `<canvas>` con **pdf.js**, cargado de forma diferida mediante un worker. Se descarta el `<iframe>` con el visor nativo del navegador.

## Alternativas consideradas

| Alternativa | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| `<iframe src=blobUrl>` | Cero código | El visor embebido no está disponible en todos los contextos (PWA, algunos navegadores); depende del plugin | Rechazada |
| `<embed>` / `<object>` | Simple | Misma limitación que el iframe | Rechazada |
| pdf.js en canvas | Control total, consistente, offline | Peso de la librería y del worker | **Aceptada** |

## Consecuencias

**Positivas**

- Vista previa consistente en todos los navegadores.
- Funciona sin plugins y sin red.
- Permite ampliar a miniaturas o extracción de texto (OCR futuro).

**Negativas**

- El worker de pdf.js pesa ~1.2 MB (se cachea y se carga solo al abrir un PDF).
- No se renderizan todas las páginas, solo la primera (suficiente para identificar el documento).

## Mitigaciones

- Importación dinámica: el bundle inicial no incluye pdf.js.
- Precarga solo bajo demanda.
- Fallback con mensaje y botón de descarga si el render falla.
