# 01 · Visión y alcance

## 1. Resumen ejecutivo

**SIGED** (Sistema Integral de Gestión Documental) es una aplicación web progresiva, offline-first, para registrar, clasificar, buscar y conservar documentos de un archivo institucional. Sustituye el control manual en papel y hojas de cálculo por un registro digital con metadatos estructurados, búsqueda indexada, borrado lógico y auditoría.

El sistema nace de una necesidad concreta observada durante una práctica profesional: un departamento de archivo con miles de expedientes físicos, sin respaldo digital, con tiempos de búsqueda de horas y conectividad inestable.

## 2. Contexto y problema

### 2.1 Situación actual (AS-IS)

| Dimensión | Situación |
|---|---|
| Registro | Libros y hojas de cálculo dispersas |
| Búsqueda | Manual, recorriendo anaqueles; horas por documento |
| Respaldo | Ninguno; solo el papel original |
| Préstamo | Registro informal, sin trazabilidad |
| Espacio | Saturación progresiva del archivo físico |
| Conectividad | Inestable o inexistente en el área de archivo |
| Conservación | Riesgo de humedad, roturas y pérdida definitiva |

### 2.2 Problema central

> La institución no puede garantizar la **disponibilidad, integridad y recuperación** de su información documental, porque el proceso depende de soportes físicos y de búsquedas manuales, en un entorno sin conectividad confiable.

### 2.3 Consecuencias

- Retraso en trámites y respuestas a requerimientos judiciales o administrativos.
- Riesgo de pérdida irreversible de documentos con valor probatorio.
- Imposibilidad de auditar quién consultó o modificó un registro.
- Duplicidad de esfuerzos y crecimiento descontrolado del acervo.

## 3. Objetivos

### 3.1 Objetivo general

Desarrollar un sistema de gestión documental **offline-first** que digitalice el registro, garantice la integridad de los documentos y reduzca el tiempo de localización de información de horas a segundos.

### 3.2 Objetivos específicos

1. Modelar un esquema de **metadatos dinámicos** que se adapte a distintos tipos documentales sin cambios de código.
2. Implementar **persistencia local** de metadatos y archivos, sin dependencia de internet.
3. Incorporar **borrado lógico** y auditoría para preservar la trazabilidad.
4. Proveer **búsqueda indexada** sobre todos los campos descriptivos.
5. Permitir **respaldos y restauración** completos del acervo digital.
6. Documentar el análisis, diseño, pruebas y operación con estándares de ingeniería de software.

## 4. Alcance

### 4.1 Incluido

- Registro y edición de documentos con archivo adjunto.
- Categorías configurables con campos dinámicos.
- Búsqueda, filtros y ordenamiento.
- Vista previa de PDF e imágenes.
- Borrado lógico, papelera y restauración.
- Eliminación definitiva desde la papelera.
- Auditoría de operaciones.
- Respaldo y restauración en JSON.
- Exportación de inventario a CSV.
- Configuración de identidad institucional y operador.
- Instalación como PWA y funcionamiento sin conexión.

### 4.2 Excluido (v1)

- Autenticación multiusuario y permisos por rol aplicados en servidor.
- Sincronización entre dispositivos o nube.
- Firma electrónica certificada.
- OCR automático de documentos escaneados.
- Gestión de préstamos físicos con calendario.
- Retención documental automatizada por tablas de plazos.
- Integración con sistemas externos (API pública).

Estas exclusiones están registradas en el [roadmap](../README.md#roadmap) y no afectan la operación del núcleo.

## 5. Interesados y actores

| Interesado | Interés | Influencia |
|---|---|---|
| Operador de archivo | Registrar y encontrar documentos rápido | Alta |
| Jefatura del archivo | Supervisar volumen, categorías y actividad | Alta |
| Auditoría interna | Verificar trazabilidad e integridad | Media |
| Institución | Cumplir normativa de conservación | Alta |
| Ciudadano | Obtener respuestas oportunas | Baja |

**Actores del sistema**

- **Operador**: registra, edita, consulta y envía documentos a papelera.
- **Coordinador**: consulta indicadores y exporta reportes.
- **Auditor**: revisa la bitácora; no modifica registros.
- **Administrador**: configura la identidad, gestiona categorías y respaldos.

> En la versión 1 el sistema opera en un puesto de trabajo con un operador identificado en la configuración. Los roles se modelan a nivel de proceso y se aplicarán cuando se incorpore autenticación.

## 6. Métricas de éxito

| Métrica | Línea base | Meta |
|---|---|---|
| Tiempo de localización de un documento | 30 min – 3 h | < 10 s |
| Documentos con respaldo digital | 0 % | 100 % de los registrados |
| Operaciones sin trazabilidad | 100 % | 0 % |
| Recuperación tras borrado accidental | Imposible | 100 % vía papelera |
| Dependencia de internet | Total para cualquier sistema en nube | Nula |

Las mediciones del piloto real se detallan en [`10-analisis-de-impacto.md`](10-analisis-de-impacto.md).

## 7. Supuestos y restricciones

**Supuestos**

- El equipo de trabajo dispone de un navegador moderno y almacenamiento local suficiente.
- Los documentos se digitalizan como PDF o imagen legible.
- El operador está capacitado en el uso básico de archivos y carpetas.

**Restricciones**

- Conectividad nula o intermitente: se descarta una arquitectura cliente-servidor tradicional.
- Presupuesto cero para licencias: solo herramientas open source.
- Hardware de captura limitado: la digitalización puede hacerse con dispositivos móviles.
- Información sensible: los datos no deben salir del dispositivo.

## 8. Glosario

| Término | Definición |
|---|---|
| **Metadato** | Dato que describe un documento (código, fecha, remitente, asunto). |
| **Esquema dinámico** | Conjunto de campos definido por categoría y almacenado como configuración. |
| **Borrado lógico** | Marcar un registro como inactivo sin eliminarlo físicamente. |
| **Persistencia offline** | Almacenar y recuperar datos sin conexión a internet. |
| **PWA** | Aplicación web instalable con funcionamiento parcial o total sin red. |
| **IndexedDB** | Base de datos transaccional del navegador, orientada a objetos. |
| **Auditoría** | Registro cronológico e inmutable de las operaciones del sistema. |
| **Trazabilidad** | Capacidad de reconstruir quién hizo qué y cuándo. |
