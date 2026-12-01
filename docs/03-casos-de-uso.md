# 03 · Casos de uso

Los casos de uso describen la interacción entre los actores y el sistema. Cada uno incluye flujo principal, flujos alternativos y excepciones.

## 1. Actores

| Actor | Descripción |
|---|---|
| **Operador** | Registra, consulta y mantiene documentos. Es el usuario primario. |
| **Coordinador** | Consulta indicadores y exporta reportes. |
| **Auditor** | Revisa la bitácora; no modifica registros. |
| **Administrador** | Configura la identidad, las categorías y los respaldos. |

En la versión 1 los actores comparten la misma sesión local; los permisos se aplican a nivel de proceso y se harán efectivos cuando se incorpore autenticación (ver roadmap).

## 2. Diagrama de casos de uso

```mermaid
flowchart LR
    OP((Operador))
    CO((Coordinador))
    AU((Auditor))
    AD((Administrador))

    OP --> CU01[Registrar documento]
    OP --> CU02[Buscar documento]
    OP --> CU03[Editar documento]
    OP --> CU04[Enviar a papelera]
    OP --> CU05[Restaurar documento]
    OP --> CU06[Eliminar definitivamente]

    AD --> CU07[Gestionar categorías]
    AD --> CU08[Configurar identidad]
    AD --> CU09[Respaldar y restaurar]

    CO --> CU10[Consultar panel]
    CO --> CU11[Exportar inventario]

    AU --> CU12[Consultar auditoría]
```

## 3. Casos de uso detallados

### CU-01 · Registrar documento

| Campo | Valor |
|---|---|
| **Actor** | Operador |
| **Precondición** | Existe al menos una categoría. |
| **Postcondición** | El documento queda activo, con archivo adjunto y evento `create` en auditoría. |
| **Requerimientos** | RF-01, RF-02, RF-03 |

**Flujo principal**

1. El operador abre *Nuevo documento*.
2. Selecciona una categoría.
3. El sistema carga los campos de metadatos definidos por la categoría.
4. El operador completa código, título, fecha, remitente, etiquetas y metadatos.
5. Adjunta el archivo.
6. El sistema valida los campos obligatorios y la unicidad del código.
7. El sistema normaliza el nombre del archivo y guarda el registro.
8. El sistema registra el evento de auditoría y muestra el detalle del documento.

**Flujos alternativos**

- **4a. Código sugerido:** si el operador deja el código vacío, el sistema propone uno con el prefijo de la categoría, el año y una secuencia.
- **5a. Sin archivo:** el sistema permite guardar el registro sin adjunto y lo indica en el detalle.

**Excepciones**

- **E1. Código duplicado:** el sistema bloquea el guardado y resalta el campo.
- **E2. Archivo demasiado grande:** el sistema rechaza el archivo si supera el límite configurado y explica el motivo.
- **E3. Campo obligatorio vacío:** el sistema impide guardar y marca los campos faltantes.

---

### CU-02 · Buscar documento

| Campo | Valor |
|---|---|
| **Actor** | Operador, Coordinador |
| **Precondición** | Existen documentos activos. |
| **Postcondición** | Se muestra la lista filtrada. |
| **Requerimientos** | RF-08, RF-07 |

**Flujo principal**

1. El operador escribe un término en el buscador.
2. El sistema consulta el índice en memoria.
3. El sistema muestra los documentos ordenados por relevancia.
4. El operador puede combinar la búsqueda con filtros de categoría y estado.

**Flujos alternativos**

- **1a. Búsqueda vacía:** el sistema muestra todos los documentos activos.
- **2a. Sin coincidencias:** el sistema muestra un estado vacío con sugerencias.

**Excepciones**

- **E1. Índice no disponible:** el sistema recurre a una búsqueda lineal sobre los campos descriptivos.

---

### CU-03 · Editar documento

| Campo | Valor |
|---|---|
| **Actor** | Operador |
| **Precondición** | El documento existe y está activo. |
| **Postcondición** | Los datos se actualizan y se registra un evento `update`. |
| **Requerimientos** | RF-04, RF-02 |

**Flujo principal**

1. El operador abre el detalle y elige *Editar*.
2. El sistema carga el formulario con los valores actuales.
3. El operador modifica los campos o reemplaza el archivo.
4. El sistema valida y guarda.
5. El sistema registra el evento de auditoría con el detalle del cambio.

**Excepciones**

- **E1. Código duplicado:** igual que CU-01/E1.
- **E2. Documento eliminado en otra pestaña:** el sistema informa que el registro ya no está disponible.

---

### CU-04 · Enviar documento a la papelera

| Campo | Valor |
|---|---|
| **Actor** | Operador |
| **Precondición** | El documento está activo. |
| **Postcondición** | El documento pasa a `deleted` y se registra un evento `soft_delete`. |
| **Requerimientos** | RF-14, RF-17 |

**Flujo principal**

1. El operador elige *Eliminar* en el detalle o en la fila.
2. El sistema solicita confirmación explicando que el documento puede restaurarse.
3. El operador confirma.
4. El sistema marca el documento como eliminado y actualiza la fecha.
5. El sistema registra la auditoría y notifica el resultado.

**Excepciones**

- **E1. Cancelación:** el documento permanece activo.

---

### CU-05 · Restaurar documento

| Campo | Valor |
|---|---|
| **Actor** | Operador |
| **Precondición** | El documento está en la papelera. |
| **Postcondición** | El documento vuelve a `active` y se registra un evento `restore`. |
| **Requerimientos** | RF-15 |

**Flujo principal**

1. El operador abre la papelera.
2. Localiza el documento y elige *Restaurar*.
3. El sistema lo reactiva y lo muestra nuevamente en el inventario.

**Excepciones**

- **E1. Código ocupado:** si otro documento activo usa el mismo código, el sistema pide cambiarlo antes de restaurar.

---

### CU-06 · Eliminar definitivamente

| Campo | Valor |
|---|---|
| **Actor** | Operador |
| **Precondición** | El documento está en la papelera. |
| **Postcondición** | El registro y su archivo se borran; se registra un evento `purge`. |
| **Requerimientos** | RF-16 |

**Flujo principal**

1. El operador elige *Eliminar definitivamente*.
2. El sistema advierte que la acción es irreversible.
3. El operador confirma.
4. El sistema elimina el registro y registra la auditoría.

**Excepciones**

- **E1. Cancelación:** el documento permanece en la papelera.

---

### CU-07 · Gestionar categorías

| Campo | Valor |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Ninguna. |
| **Postcondición** | La categoría queda creada, editada o eliminada. |
| **Requerimientos** | RF-09 a RF-13 |

**Flujo principal**

1. El administrador abre *Categorías*.
2. Crea una categoría con nombre, código, color y descripción.
3. Define los campos de metadatos (tipo, etiqueta, obligatoriedad, opciones).
4. Guarda; el sistema valida que el código no se repita.
5. La categoría aparece disponible en el formulario de documentos.

**Excepciones**

- **E1. Código repetido:** el sistema lo rechaza.
- **E2. Eliminar categoría en uso:** el sistema bloquea la acción e indica cuántos documentos la referencian.

---

### CU-08 · Configurar identidad del sistema

| Campo | Valor |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Ninguna. |
| **Postcondición** | La institución y el operador quedan guardados. |
| **Requerimientos** | RF-24 |

**Flujo principal**

1. El administrador abre *Configuración*.
2. Edita el nombre de la institución y del operador.
3. Guarda; el sistema registra el cambio en auditoría.

**Excepciones**

- **E1. Campos vacíos:** el sistema impide guardar.

---

### CU-09 · Respaldar y restaurar

| Campo | Valor |
|---|---|
| **Actor** | Administrador |
| **Precondición** | Existen datos. |
| **Postcondición** | Se descarga un respaldo válido o se restaura uno existente. |
| **Requerimientos** | RF-21, RF-22 |

**Flujo principal (respaldo)**

1. El administrador elige *Descargar respaldo*.
2. El sistema serializa categorías, documentos, archivos y auditoría.
3. El sistema descarga el JSON y registra la fecha del último respaldo.

**Flujo principal (restauración)**

1. El administrador selecciona un archivo JSON.
2. El sistema valida versión y estructura.
3. El sistema reemplaza los datos locales en una transacción.
4. El sistema registra el evento `import`.

**Excepciones**

- **E1. JSON inválido:** el sistema rechaza el archivo sin modificar la base.
- **E2. Versión incompatible:** el sistema informa la versión esperada.

---

### CU-10 · Consultar panel de control

| Campo | Valor |
|---|---|
| **Actor** | Coordinador |
| **Precondición** | Ninguna. |
| **Postcondición** | Se muestran los indicadores actualizados. |
| **Requerimientos** | RF-26, RF-27 |

**Flujo principal**

1. El coordinador abre el panel.
2. El sistema calcula documentos activos, en papelera, categorías y almacenamiento.
3. El sistema muestra la actividad reciente y la distribución por categoría.

---

### CU-11 · Exportar inventario

| Campo | Valor |
|---|---|
| **Actor** | Coordinador |
| **Precondición** | Existen documentos. |
| **Postcondición** | Se descarga un CSV con el inventario. |
| **Requerimientos** | RF-23 |

**Flujo principal**

1. El coordinador elige *Exportar CSV*.
2. El sistema genera el archivo con los documentos filtrados.
3. El sistema registra el evento `export`.

---

### CU-12 · Consultar auditoría

| Campo | Valor |
|---|---|
| **Actor** | Auditor |
| **Precondición** | Existen eventos registrados. |
| **Postcondición** | Se muestra la bitácora filtrada. |
| **Requerimientos** | RF-17, RF-18 |

**Flujo principal**

1. El auditor abre *Auditoría*.
2. El sistema lista los eventos del más reciente al más antiguo.
3. El auditor filtra por acción o busca por actor, detalle o identificador.
4. El auditor puede exportar el resultado a CSV.

**Excepciones**

- **E1. Sin eventos:** el sistema muestra un estado vacío.
