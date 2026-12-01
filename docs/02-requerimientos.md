# 02 · Especificación de requerimientos

Especificación basada en la estructura de **IEEE 830** (guía para especificaciones de requisitos de software), adaptada a un proyecto de una sola persona y alcance acotado.

- **Producto:** SIGED — Sistema Integral de Gestión Documental
- **Versión:** 1.0
- **Autor:** Jonneider Almeida
- **Estado:** aprobado para la versión 1

---

## 1. Requerimientos funcionales

Cada requerimiento tiene un identificador estable (`RF-xx`) que se usa en la [matriz de trazabilidad](07-matriz-trazabilidad.md) y en el [plan de pruebas](08-plan-de-pruebas.md).

### 1.1 Gestión de documentos

| ID | Requerimiento | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-01 | El sistema debe permitir registrar un documento con código, título, categoría, fecha, remitente, etiquetas y archivo adjunto. | Alta | El registro aparece en el inventario con estado `active` y un evento `create` en auditoría. |
| RF-02 | El sistema debe validar que el código sea único entre los documentos activos. | Alta | Un código duplicado impide guardar y muestra un mensaje de error asociado al campo. |
| RF-03 | El sistema debe generar automáticamente el nombre del archivo con el patrón `CODIGO_REMITENTE_FECHA.ext`. | Media | El nombre resultante se muestra en el formulario y en el detalle. |
| RF-04 | El sistema debe permitir editar los datos y el archivo de un documento existente. | Alta | Los cambios se reflejan en el detalle y generan un evento `update`. |
| RF-05 | El sistema debe mostrar una vista previa del archivo cuando sea PDF o imagen. | Media | El PDF se renderiza en un canvas; la imagen se muestra completa. |
| RF-06 | El sistema debe permitir descargar el archivo original del documento. | Alta | La descarga conserva el nombre normalizado y el tipo MIME. |
| RF-07 | El sistema debe permitir filtrar por categoría, estado y ordenar por fecha, título o código. | Media | Los filtros se combinan y la tabla refleja el resultado. |
| RF-08 | El sistema debe permitir buscar por código, título, remitente, etiquetas y metadatos. | Alta | La búsqueda devuelve coincidencias parciales y tolera errores tipográficos. |

### 1.2 Categorías y metadatos dinámicos

| ID | Requerimiento | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-09 | El sistema debe permitir crear categorías con nombre, código, color, descripción y campos propios. | Alta | La categoría queda disponible en el formulario de documentos. |
| RF-10 | El sistema debe permitir definir campos de tipo texto, texto largo, fecha, número y lista. | Alta | Cada tipo se renderiza con el control adecuado. |
| RF-11 | El sistema debe generar el formulario de metadatos a partir del esquema de la categoría. | Alta | Al cambiar de categoría, los campos se actualizan sin recargar la página. |
| RF-12 | El sistema debe impedir eliminar una categoría con documentos asociados. | Alta | La acción se bloquea con un mensaje que indica cuántos documentos la usan. |
| RF-13 | El sistema debe permitir editar una categoría sin perder los metadatos ya almacenados. | Media | Los documentos existentes conservan sus valores; los campos nuevos aparecen vacíos. |

### 1.3 Integridad y trazabilidad

| ID | Requerimiento | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-14 | El sistema debe aplicar borrado lógico al eliminar un documento. | Alta | El documento pasa a `deleted`, conserva su archivo y deja de listarse en el inventario activo. |
| RF-15 | El sistema debe ofrecer una papelera con opción de restaurar. | Alta | El documento restaurado vuelve a `active` y genera un evento `restore`. |
| RF-16 | El sistema debe permitir eliminar definitivamente un documento desde la papelera, con confirmación. | Media | El registro y su archivo se borran y se registra un evento `purge`. |
| RF-17 | El sistema debe registrar en auditoría toda operación sobre documentos y categorías. | Alta | Cada evento guarda fecha, actor, acción, entidad, identificador y detalle. |
| RF-18 | El sistema debe permitir consultar y filtrar la auditoría, y exportarla a CSV. | Media | El CSV descargado contiene los eventos filtrados. |

### 1.4 Persistencia y respaldo

| ID | Requerimiento | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-19 | El sistema debe almacenar metadatos y archivos en el dispositivo, sin servidor. | Alta | Tras cerrar y abrir el navegador, los datos persisten. |
| RF-20 | El sistema debe funcionar sin conexión a internet una vez cargado. | Alta | Con la red desactivada, la navegación y la búsqueda siguen operativas. |
| RF-21 | El sistema debe exportar un respaldo completo en JSON (categorías, documentos, archivos y auditoría). | Alta | El archivo descargado puede reimportarse en otro equipo. |
| RF-22 | El sistema debe restaurar un respaldo validando su estructura antes de sobrescribir datos. | Alta | Un archivo inválido se rechaza sin alterar la base local. |
| RF-23 | El sistema debe exportar el inventario de documentos a CSV. | Baja | El CSV incluye código, título, categoría, fecha, remitente y estado. |
| RF-24 | El sistema debe permitir configurar el nombre de la institución y del operador. | Media | El operador aparece en los eventos de auditoría posteriores. |
| RF-25 | El sistema debe permitir restablecer los datos de demostración. | Baja | La base vuelve al conjunto inicial de 6 categorías y 21 documentos. |

### 1.5 Indicadores y ayuda

| ID | Requerimiento | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-26 | El sistema debe mostrar un panel con documentos activos, en papelera, categorías, almacenamiento y actividad reciente. | Media | Los indicadores se actualizan en tiempo real al operar. |
| RF-27 | El sistema debe mostrar la distribución de documentos por categoría. | Baja | El gráfico refleja los conteos reales. |
| RF-28 | El sistema debe incluir una guía de uso dentro de la aplicación. | Baja | La guía enlaza a las pantallas principales. |
| RF-29 | El sistema debe instalarse como aplicación (PWA) y conservar los assets en caché. | Media | El navegador ofrece la instalación y la app abre sin red. |

---

## 2. Requerimientos no funcionales

| ID | Categoría | Requerimiento | Verificación |
|---|---|---|---|
| RNF-01 | Rendimiento | La búsqueda sobre 20 000 registros debe responder en menos de 200 ms en un equipo de gama media. | Prueba de carga con dataset sintético. |
| RNF-02 | Rendimiento | El arranque en frío debe mostrar el panel en menos de 3 s en una conexión 3G simulada. | Lighthouse / DevTools throttling. |
| RNF-03 | Usabilidad | Toda operación destructiva debe requerir confirmación explícita. | Revisión de flujos y pruebas E2E. |
| RNF-04 | Accesibilidad | La interfaz debe cumplir WCAG 2.1 nivel AA en contraste, foco y etiquetado de formularios. | Auditoría con axe + revisión manual. |
| RNF-05 | Compatibilidad | Debe funcionar en las dos últimas versiones de Chrome, Edge, Firefox y Safari. | Matriz de navegadores. |
| RNF-06 | Portabilidad | El respaldo debe poder restaurarse en otro equipo y otro navegador. | Prueba de exportación/importación cruzada. |
| RNF-07 | Seguridad | Los datos no deben salir del dispositivo; no se realizan peticiones a servicios externos. | Inspección de red. |
| RNF-08 | Seguridad | Un respaldo corrupto o malformado no debe sobrescribir datos válidos. | Prueba con JSON inválido. |
| RNF-09 | Mantenibilidad | El código debe pasar la verificación de tipos estricta (`tsc --noEmit`) sin errores. | CI. |
| RNF-10 | Mantenibilidad | Las funciones puras críticas (nombres, búsqueda, CSV) deben tener pruebas unitarias. | Cobertura de `src/lib/*.test.ts`. |
| RNF-11 | Disponibilidad | La aplicación debe operar sin backend; no depende de un servidor de aplicaciones. | Arquitectura local-first. |
| RNF-12 | Escalabilidad | El modelo debe admitir nuevas categorías y campos sin migraciones de esquema. | RF-09 a RF-13. |
| RNF-13 | Documentación | Cada decisión arquitectónica relevante debe tener un ADR. | `docs/adr/`. |
| RNF-14 | Internacionalización | Los formatos de fecha y número deben respetar la configuración regional `es-VE`. | Revisión de `Intl`. |

---

## 3. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Un documento siempre pertenece a una categoría existente. |
| RN-02 | El código de un documento es único entre los documentos activos; puede reutilizarse si el anterior fue purgado. |
| RN-03 | El borrado de documentos es lógico por defecto; el borrado físico solo ocurre desde la papelera. |
| RN-04 | Una categoría con documentos asociados (activos o en papelera) no puede eliminarse. |
| RN-05 | Todo evento de auditoría es inmutable: no se edita ni se elimina desde la interfaz. |
| RN-06 | El nombre del archivo se deriva del código, el remitente y la fecha del documento, no del nombre original. |
| RN-07 | Un respaldo solo es válido si declara versión, fecha y las colecciones mínimas. |

---

## 4. Supuestos de implementación

- El almacenamiento disponible del navegador es suficiente para el acervo digitalizado (IndexedDB admite cientos de MB según cuota del navegador).
- El operador mantiene una rutina de respaldo periódico; el sistema registra la fecha del último respaldo.
- La institución define su propio esquema de categorías; el sistema entrega un conjunto inicial editable.
