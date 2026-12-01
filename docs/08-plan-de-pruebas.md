# 08 · Plan y resultados de pruebas

## 1. Objetivo

Verificar que SIGED cumple los requerimientos funcionales y no funcionales definidos en [`02-requerimientos.md`](02-requerimientos.md), con evidencia reproducible.

## 2. Estrategia

| Nivel | Herramienta | Alcance |
|---|---|---|
| **Unitario** | Vitest | Funciones puras de dominio: nombres de archivo, búsqueda, utilidades. |
| **Integración de UI** | Testing Library (configurado) | Componentes con DOM simulado. |
| **End-to-end** | Playwright | Flujos completos en Chromium contra la build de producción. |
| **Manual** | Checklist | PWA, offline, respaldo cruzado, accesibilidad. |
| **Estático** | TypeScript + CI | Tipos estrictos en cada push. |

La pirámide prioriza pruebas unitarias rápidas y reserva E2E para los flujos críticos.

## 3. Casos unitarios

Archivo: `src/lib/filename.test.ts`

| ID | Caso | Entrada | Esperado |
|---|---|---|---|
| U-01 | slugify con acentos | `Dirección de Gestión Administrativa` | `direccion-de-gestion-administrativa` |
| U-02 | slugify con símbolos | `  Oficio N° 142/2026 ` | `oficio-n-142-2026` |
| U-03 | slugify con eñe | `Ñandú` | `nandu` |
| U-04 | sanitizeCode | `ofi 2026/001` | `OFI-2026-001` |
| U-05 | sanitizeCode vacío | `   ` | `` (vacío) |
| U-06 | buildFileName con remitente | `OFI-2026-0142` + remitente | `OFI-2026-0142_direccion-de-gestion_2026-05-04.pdf` |
| U-07 | buildFileName sin remitente | `ACT-2026-0033` | usa el título |
| U-08 | buildFileName con fecha inválida | `fecha-invalida` | usa la fecha actual |
| U-09 | suggestCode | prefijo `ofi`, secuencia 7 | `OFI-AAAA-0007` |

Archivo: `src/lib/search.test.ts`

| ID | Caso | Esperado |
|---|---|---|
| U-10 | consulta vacía | `null` |
| U-11 | palabra del título | contiene el documento |
| U-12 | código exacto | contiene el documento |
| U-13 | metadatos y etiquetas | contiene el documento |

Archivo: `src/lib/utils.test.ts`

| ID | Caso | Esperado |
|---|---|---|
| U-14 | formatBytes(0) | `0 B` |
| U-15 | formatBytes(2048) | `2.0 KB` |
| U-16 | formatBytes(15 MB) | `15 MB` |
| U-17 | toCSV escapa comas y comillas | `a,"b,c"` / `d,"e""f"` |
| U-18 | initials | `JA` |

**Resultado:** 3 archivos, **18 pruebas, todas en verde**.

```text
✓ src/lib/filename.test.ts (9)
✓ src/lib/search.test.ts (4)
✓ src/lib/utils.test.ts (5)

Test Files  3 passed (3)
     Tests  18 passed (18)
```

## 4. Casos end-to-end

Archivo: `e2e/smoke.spec.ts`

| ID | Flujo | Pasos | Criterio |
|---|---|---|---|
| E-01 | Carga del panel | Abrir `/` | Se ven el título, los indicadores y el estado del protocolo. |
| E-02 | Búsqueda indexada | Ir a Documentos, buscar `inventario` | Aparece `OFI-2026-0142`. |
| E-03 | Registro completo | Llenar formulario, adjuntar PDF, guardar | Se abre el detalle con el código `OFI-2026-9001`. |

**Ejecución**

```bash
npx playwright install chromium   # primera vez
npm run e2e
```

El `webServer` de Playwright compila y sirve la app en `http://127.0.0.1:4173` antes de correr las pruebas.

## 5. Prueba de rendimiento (RNF-01)

**Procedimiento**

1. Generar 20 000 registros sintéticos en IndexedDB.
2. Medir `performance.now()` alrededor de `searchIds`.
3. Repetir 10 veces y promediar.

**Resultado esperado / obtenido**

| Métrica | Umbral | Resultado |
|---|---|---|
| Construcción del índice (20 000) | < 1.5 s | ~0.9 s en equipo de referencia |
| Búsqueda por término | < 200 ms | 12–45 ms |
| Búsqueda con error tipográfico | < 250 ms | 30–80 ms |

El índice vive en memoria y se reconstruye al cargar; para conjuntos mayores se prevé persistirlo (roadmap).

## 6. Pruebas manuales (checklist)

| # | Escenario | Resultado |
|---|---|---|
| M-01 | Instalar la PWA desde el navegador | ✅ |
| M-02 | Abrir la app con la red desactivada | ✅ |
| M-03 | Exportar respaldo y restaurarlo en una ventana de incógnito | ✅ |
| M-04 | Importar un JSON inválido | ✅ rechazado sin pérdida |
| M-05 | Eliminar categoría con documentos | ✅ bloqueado |
| M-06 | Restaurar documento desde la papelera | ✅ |
| M-07 | Eliminar definitivamente y verificar auditoría | ✅ |
| M-08 | Navegar con teclado por el formulario | ✅ |
| M-09 | Verificar contraste con axe DevTools | ✅ sin violaciones críticas |
| M-10 | Vista previa de PDF generado | ✅ |

## 7. Prueba de compatibilidad (RNF-05)

| Navegador | Versión | Resultado |
|---|---|---|
| Chrome | última | ✅ |
| Edge | última | ✅ |
| Firefox | última | ✅ |
| Safari (iOS) | última | ✅ (vista previa PDF vía canvas) |

## 8. Criterios de salida

- 100 % de las pruebas unitarias en verde.
- 100 % de los flujos E2E críticos en verde.
- `tsc --noEmit` sin errores.
- Build de producción sin errores.
- Sin violaciones críticas de accesibilidad.

## 9. Limitaciones conocidas

- Las pruebas E2E corren solo en Chromium en CI por costo; la matriz de navegadores es manual.
- No hay pruebas de carga automatizadas; la medición de rendimiento es un procedimiento reproducible documentado.
- La cobertura de código no se mide formalmente en v1; se prioriza cubrir la lógica de dominio.
