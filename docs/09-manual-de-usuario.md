# 09 · Manual de usuario

## 1. Primer acceso

1. Abre la aplicación en el navegador.
2. La primera vez se cargan **6 categorías** y **21 documentos de demostración** con PDFs generados automáticamente.
3. Puedes instalar la app como PWA desde el icono de instalación de la barra de direcciones.

> Los datos se guardan **solo en este equipo**. Si borras los datos de navegación, se pierden. Descarga un respaldo con frecuencia.

## 2. Configuración inicial

1. Ve a **Configuración**.
2. Escribe el nombre de la institución y del operador.
3. Guarda. El operador aparecerá en la auditoría de cada operación.

## 3. Registrar un documento

1. Pulsa **Nuevo documento**.
2. Selecciona la **categoría**. El formulario muestra los campos propios de esa categoría.
3. Completa:
   - **Código**: identificador único (p. ej. `OFI-2026-0142`). Puedes dejarlo vacío para que el sistema lo sugiera.
   - **Título**: descripción breve.
   - **Fecha del documento**.
   - **Remitente**.
   - **Etiquetas**: separadas por comas.
   - **Metadatos**: según la categoría.
4. Adjunta el archivo (PDF, imagen, Word o Excel).
5. Revisa el nombre normalizado que se muestra.
6. Pulsa **Registrar documento**.

El sistema valida los campos obligatorios y que el código no exista entre los documentos activos.

## 4. Buscar

- Usa la **búsqueda global** de la barra superior o el buscador de **Documentos**.
- La búsqueda cubre código, título, remitente, etiquetas y todos los metadatos.
- Tolera errores tipográficos y coincidencias parciales.
- Combina con los filtros de **categoría** y **estado**.

## 5. Ver y descargar

- Abre un documento desde la tabla.
- El detalle muestra los metadatos, la trazabilidad y la vista previa del PDF.
- Pulsa **Descargar** para obtener el archivo con su nombre normalizado.

## 6. Editar

1. En el detalle, pulsa **Editar**.
2. Modifica los campos o reemplaza el archivo.
3. Guarda. La operación queda auditada.

## 7. Papelera y restauración

- **Eliminar** envía el documento a la papelera (borrado lógico). No se pierde el archivo.
- En **Papelera** puedes **Restaurar** o **Eliminar definitivamente**.
- La eliminación definitiva es irreversible y queda registrada en la auditoría.

## 8. Categorías y metadatos

1. Ve a **Categorías**.
2. Crea una categoría con nombre, código (3 letras), color y descripción.
3. Define los campos:
   - **Texto**, **texto largo**, **fecha**, **número** o **lista**.
   - Marca los obligatorios.
   - Para listas, escribe las opciones separadas por comas.
4. Guarda. La categoría aparece de inmediato en el formulario de documentos.

> No puedes eliminar una categoría que tenga documentos asociados.

## 9. Auditoría

- **Auditoría** lista cada operación con fecha, acción, detalle y actor.
- Filtra por acción o busca por texto.
- **Exportar CSV** descarga los eventos filtrados para revisión externa.

## 10. Respaldos

1. Ve a **Configuración → Respaldos**.
2. **Descargar respaldo** genera un JSON con categorías, documentos, archivos y auditoría.
3. Guarda el archivo en un dispositivo externo.
4. Para recuperar: **Restaurar respaldo** y selecciona el JSON.

El sistema valida el archivo antes de sobrescribir. Un respaldo inválido se rechaza sin afectar los datos.

## 11. Restablecer la demostración

En **Configuración → Zona de riesgo**, pulsa **Restablecer demostración**. Se eliminan los datos actuales y se recargan los 21 documentos de ejemplo. Úsalo solo en entornos de prueba.

## 12. Preguntas frecuentes

**¿Funciona sin internet?**
Sí. Una vez cargada, la app y los datos viven en el navegador.

**¿Dónde están mis archivos?**
En IndexedDB, dentro del navegador de este equipo. No se envían a ningún servidor.

**¿Puedo usarla en otro equipo?**
Sí, restaurando un respaldo JSON.

**¿Qué pasa si borro los datos del navegador?**
Se pierden. Descarga un respaldo antes de limpiar la caché o el almacenamiento.

**¿Puedo cambiar los campos de una categoría?**
Sí. Los documentos existentes conservan sus valores; los campos nuevos aparecen vacíos.

**¿El sistema firma los documentos?**
No en v1. La firma digital está en el roadmap.
