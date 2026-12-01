# 10 · Análisis de impacto y retorno

Este documento estima el efecto operativo de SIGED y el costo de mantenerlo. Las cifras son **estimaciones razonadas** basadas en el proceso descrito en [`06-procesos-bpmn.md`](06-procesos-bpmn.md), no mediciones de un despliegue masivo.

## 1. Supuestos del cálculo

| Variable | Valor asumido | Fuente |
|---|---|---|
| Documentos consultados por día | 8 | Observación del proceso de archivo |
| Tiempo medio de búsqueda actual | 45 min | Rango 30 min – 3 h |
| Tiempo medio con SIGED | 15 s | Búsqueda indexada + apertura |
| Días laborables al mes | 21 | Calendario estándar |
| Costo hora del operador | 6 USD (referencia local) | Estimación conservadora |
| Documentos registrados por día | 5 | Flujo de mesa de partes |
| Tiempo de registro actual | 7 min | Manual |
| Tiempo de registro con SIGED | 2 min | Digitalización + metadatos |

## 2. Ahorro en búsquedas

```text
Ahorro por consulta = 45 min − 0.25 min ≈ 44.75 min ≈ 0.746 h
Consultas al mes     = 8 × 21 = 168
Ahorro mensual       = 168 × 0.746 h ≈ 125.3 h
Ahorro en dinero     = 125.3 h × 6 USD ≈ 752 USD / mes
```

## 3. Ahorro en registro

```text
Ahorro por registro = 7 min − 2 min = 5 min ≈ 0.083 h
Registros al mes    = 5 × 21 = 105
Ahorro mensual      = 105 × 0.083 h ≈ 8.75 h ≈ 52.5 USD / mes
```

## 4. Ahorro total estimado

| Concepto | Horas/mes | USD/mes |
|---|---|---|
| Búsquedas | 125.3 | 752 |
| Registro | 8.8 | 53 |
| **Total** | **134.1** | **~805** |

A 12 meses: **~1 609 horas** y **~9 660 USD** de capacidad liberada (a costo de referencia).

## 5. Beneficios no monetizables

| Beneficio | Impacto |
|---|---|
| **Integridad documental** | Elimina la pérdida por deterioro o extravío; el archivo digital es respaldo del físico. |
| **Trazabilidad** | Cada operación queda auditada; responde a requerimientos de control interno. |
| **Continuidad** | El respaldo JSON permite recuperar el acervo ante fallas de hardware. |
| **Cumplimiento** | Facilita demostrar conservación y acceso ordenado de documentos. |
| **Escalabilidad** | Nuevas categorías sin desarrollo adicional. |
| **Independencia tecnológica** | Sin licencias, sin servidores, sin dependencia de internet. |

## 6. Costos

| Concepto | Costo |
|---|---|
| Licencias de software | 0 USD (open source) |
| Infraestructura | 0 USD (hosting estático gratuito para la demo; el uso real es local) |
| Desarrollo inicial | Proyecto de portafolio (costo hundido) |
| Mantenimiento | ~4 h/mes (respaldos, ajustes de categorías, actualizaciones) |
| Capacitación | ~2 h por operador |

## 7. Riesgos y mitigación

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Pérdida de datos del navegador | Media | Alto | Respaldo periódico + aviso en la interfaz |
| Cuota de almacenamiento agotada | Baja | Medio | Indicador de uso; archivo por año |
| Baja adopción por parte del personal | Media | Medio | Manual de usuario + capacitación breve |
| PDFs escaneados ilegibles | Media | Bajo | Política de digitalización; OCR en roadmap |
| Dependencia de un solo equipo | Alta | Alto | Respaldo externo y restauración probada |

## 8. Conclusión

El mayor valor de SIGED no es el ahorro de horas, sino **convertir un archivo físico vulnerable en un acervo digital íntegro, buscable y auditable**, con un costo de operación cercano a cero. El ahorro estimado (~134 h/mes) justifica ampliamente el mantenimiento (~4 h/mes) y deja capacidad para tareas de mayor valor.

## 9. Nota metodológica

Las estimaciones usan el escenario conservador (45 min de búsqueda, no 3 h). Un piloto real debería medir tiempos antes y después con una muestra de 30 búsquedas y 30 registros para validar los supuestos.
