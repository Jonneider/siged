# 06 · Procesos AS-IS / TO-BE

## 1. Proceso de archivo documental

### 1.1 AS-IS (situación actual)

```mermaid
flowchart TD
    A[Llega un documento físico] --> B[Se recibe en mesa de partes]
    B --> C{¿Tiene número de oficio?}
    C -- No --> D[Se asigna número manual en libro]
    C -- Sí --> E[Se anota en el libro de registro]
    D --> E
    E --> F[Se archiva en carpeta física por tipo]
    F --> G[Se anota ubicación en hoja de cálculo]
    G --> H[Se presta si se solicita]
    H --> I[Se anota el préstamo a mano]
    I --> J{¿Se devuelve?}
    J -- No --> K[Documento perdido sin trazabilidad]
    J -- Sí --> L[Se rearchiva]
    L --> M[Solicitud de búsqueda]
    M --> N[Recorrido manual de anaqueles]
    N --> O{¿Se encuentra?}
    O -- No --> P[Búsqueda de horas o pérdida definitiva]
    O -- Sí --> Q[Entrega del documento]
```

**Problemas identificados**

| # | Problema | Consecuencia |
|---|---|---|
| P1 | Registro en papel y hojas de cálculo dispersas | Duplicidad, errores y datos incompletos |
| P2 | Búsqueda manual en anaqueles | De 30 minutos a 3 horas por documento |
| P3 | Sin respaldo digital | Pérdida irreversible ante deterioro o siniestro |
| P4 | Préstamos sin control | Documentos extraviados sin responsable |
| P5 | Sin auditoría | Imposible saber quién consultó o modificó |
| P6 | Dependencia del espacio físico | Saturación progresiva del archivo |

### 1.2 TO-BE (situación propuesta)

```mermaid
flowchart TD
    A[Llega un documento] --> B[Se digitaliza en PDF o imagen]
    B --> C[Operador abre SIGED]
    C --> D[Selecciona categoría]
    D --> E[Completa metadatos del esquema]
    E --> F[Adjunta el archivo]
    F --> G[El sistema valida y normaliza el nombre]
    G --> H[Guarda en IndexedDB y registra auditoría]
    H --> I[Documento disponible en segundos]
    I --> J[Solicitud de búsqueda]
    J --> K[Búsqueda indexada]
    K --> L{¿Coincidencias?}
    L -- Sí --> M[Vista previa o descarga]
    L -- No --> N[Ajustar término o filtros]
    N --> K
    M --> O[Operación auditada]
```

**Mejoras**

| # | Mejora | Beneficio |
|---|---|---|
| M1 | Registro digital con metadatos estructurados | Datos completos y consistentes |
| M2 | Búsqueda indexada | Localización en segundos |
| M3 | Respaldo JSON | Recuperación ante fallas |
| M4 | Borrado lógico | Sin pérdidas accidentales |
| M5 | Auditoría inmutable | Trazabilidad completa |
| M6 | Almacenamiento local | Independencia de internet |

## 2. Proceso de gestión de un documento (TO-BE detallado)

```mermaid
flowchart TD
    subgraph Registro
        R1[Inicio] --> R2[Seleccionar categoría]
        R2 --> R3[Completar metadatos]
        R3 --> R4[Adjuntar archivo]
        R4 --> R5{¿Datos válidos?}
        R5 -- No --> R6[Mostrar errores] --> R3
        R5 -- Sí --> R7[Normalizar nombre]
        R7 --> R8[Guardar + auditar]
    end

    subgraph Consulta
        C1[Buscar] --> C2{¿Resultados?}
        C2 -- Sí --> C3[Ver detalle / descargar]
        C2 -- No --> C4[Ajustar filtros] --> C1
    end

    subgraph Baja
        B1[Solicitar eliminación] --> B2[Confirmar]
        B2 --> B3[Estado = deleted + auditar]
        B3 --> B4{¿Restaurar?}
        B4 -- Sí --> B5[Estado = active + auditar]
        B4 -- No --> B6[Purga definitiva + auditar]
    end

    R8 --> C1
    C3 --> B1
```

## 3. Proceso de respaldo

```mermaid
flowchart LR
    A[Inicio de jornada] --> B[Operar normalmente]
    B --> C[Fin de jornada]
    C --> D[Descargar respaldo JSON]
    D --> E[Copiar a dispositivo externo]
    E --> F[Registrar fecha en configuración]
    F --> G{¿Falla del equipo?}
    G -- Sí --> H[Restaurar respaldo en equipo nuevo]
    G -- No --> B
    H --> I[Verificar documentos y auditoría]
```

## 4. Comparativa de indicadores

| Indicador | AS-IS | TO-BE | Mejora |
|---|---|---|---|
| Tiempo de búsqueda | 30 min – 3 h | < 10 s | > 99 % |
| Registro de un documento | 5 – 10 min | 1 – 2 min | ~80 % |
| Documentos con respaldo | 0 % | 100 % | — |
| Operaciones auditadas | 0 % | 100 % | — |
| Recuperación tras error | Imposible | Inmediata (papelera) | — |
| Dependencia de internet | Total (sistemas en nube) | Nula | — |

Los cálculos de ahorro se detallan en [`10-analisis-de-impacto.md`](10-analisis-de-impacto.md).

## 5. Notación

Los diagramas usan sintaxis Mermaid (`flowchart`) por legibilidad en Markdown y control de versiones. Representan el mismo contenido que un diagrama BPMN: eventos de inicio/fin, actividades, compuertas de decisión y flujos. En un contexto formal se pueden exportar a BPMN 2.0; la lógica de negocio es la misma.
