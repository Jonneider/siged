import { db, logAudit } from './db'
import { buildFileName } from './filename'
import type { Category, CategoryField, DocRecord, FieldType } from './types'

function field(
  key: string,
  label: string,
  type: FieldType,
  required: boolean,
  placeholder?: string,
  options?: string[],
): CategoryField {
  return {
    id: key,
    key,
    label,
    type,
    required,
    placeholder,
    options,
  }
}

const createdAt = new Date().toISOString()

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'cat-oficios',
    name: 'Oficios',
    code: 'OFI',
    color: '#2563eb',
    description: 'Comunicaciones formales emitidas o recibidas por la institución.',
    createdAt,
    fields: [
      field('numero_oficio', 'N° de oficio', 'text', true, 'OFI-2026-0000'),
      field('remitente', 'Remitente', 'text', true, 'Dirección o unidad emisora'),
      field('destinatario', 'Destinatario', 'text', false),
      field('asunto', 'Asunto', 'textarea', true),
      field('fecha_emision', 'Fecha de emisión', 'date', true),
    ],
  },
  {
    id: 'cat-denuncias',
    name: 'Denuncias',
    code: 'DEN',
    color: '#dc2626',
    description: 'Registro de denuncias ciudadanas y su clasificación inicial.',
    createdAt,
    fields: [
      field('numero_denuncia', 'N° de denuncia', 'text', true, 'DEN-2026-0000'),
      field('denunciante', 'Denunciante', 'text', true),
      field('cedula', 'Cédula de identidad', 'text', false, 'V-00.000.000'),
      field('delito', 'Tipo de delito', 'select', true, undefined, [
        'Hurto',
        'Robo',
        'Violencia de género',
        'Conflicto vecinal',
        'Otro',
      ]),
      field('descripcion', 'Descripción de los hechos', 'textarea', true),
    ],
  },
  {
    id: 'cat-expedientes',
    name: 'Expedientes',
    code: 'EXP',
    color: '#7c3aed',
    description: 'Expedientes administrativos y de investigación con seguimiento procesal.',
    createdAt,
    fields: [
      field('numero_expediente', 'N° de expediente', 'text', true, 'EXP-2026-0000'),
      field('investigado', 'Investigado / sujeto', 'text', false),
      field('fiscalia', 'Fiscalía u oficina', 'text', false),
      field('estado_procesal', 'Estado procesal', 'select', true, undefined, [
        'En investigación',
        'Archivado',
        'Cerrado',
      ]),
      field('observaciones', 'Observaciones', 'textarea', false),
    ],
  },
  {
    id: 'cat-actas',
    name: 'Actas',
    code: 'ACT',
    color: '#0891b2',
    description: 'Actas de entrega, reuniones, capacitaciones y actuaciones internas.',
    createdAt,
    fields: [
      field('numero_acta', 'N° de acta', 'text', true, 'ACT-2026-0000'),
      field('tipo', 'Tipo de acta', 'select', true, undefined, [
        'Policial',
        'Administrativa',
        'Entrega',
        'Capacitación',
      ]),
      field('participantes', 'Participantes', 'textarea', false),
      field('contenido', 'Contenido del acta', 'textarea', true),
    ],
  },
  {
    id: 'cat-informes',
    name: 'Informes',
    code: 'INF',
    color: '#059669',
    description: 'Informes de gestión, pruebas y resultados con métricas operativas.',
    createdAt,
    fields: [
      field('numero_informe', 'N° de informe', 'text', true, 'INF-2026-0000'),
      field('area', 'Área responsable', 'text', true),
      field('periodo', 'Período reportado', 'text', false, 'Mayo 2026'),
      field('resumen', 'Resumen ejecutivo', 'textarea', true),
    ],
  },
  {
    id: 'cat-correspondencia',
    name: 'Correspondencia',
    code: 'COR',
    color: '#d97706',
    description: 'Comunicaciones externas, circulares y notificaciones recibidas.',
    createdAt,
    fields: [
      field('referencia', 'Referencia', 'text', true),
      field('remitente', 'Remitente', 'text', true),
      field('destinatario', 'Destinatario', 'text', false),
      field('fecha_recepcion', 'Fecha de recepción', 'date', true),
      field('asunto', 'Asunto', 'textarea', true),
    ],
  },
]

interface SeedDoc {
  categoryId: string
  code: string
  title: string
  sender: string
  documentDate: string
  tags: string[]
  metadata: Record<string, string>
  deleted?: boolean
  deletedAt?: string
}

export const SEED_DOCUMENTS: SeedDoc[] = [
  {
    categoryId: 'cat-oficios',
    code: 'OFI-2026-0142',
    title: 'Solicitud de actualización del inventario archivístico',
    sender: 'Dirección de Gestión Administrativa',
    documentDate: '2026-05-04',
    tags: ['inventario', 'digitalización'],
    metadata: {
      numero_oficio: 'OFI-2026-0142',
      remitente: 'Dirección de Gestión Administrativa',
      destinatario: 'Departamento de Archivo y Registro',
      asunto:
        'Solicitar la actualización del inventario archivístico correspondiente al primer trimestre del año en curso.',
      fecha_emision: '2026-05-04',
    },
  },
  {
    categoryId: 'cat-oficios',
    code: 'OFI-2026-0157',
    title: 'Remisión de expedientes para digitalización',
    sender: 'Departamento de Archivo y Registro',
    documentDate: '2026-05-12',
    tags: ['expedientes', 'prioridad-alta'],
    metadata: {
      numero_oficio: 'OFI-2026-0157',
      remitente: 'Departamento de Archivo y Registro',
      destinatario: 'Unidad de Tecnología',
      asunto: 'Remitir lote de 48 expedientes para su digitalización y carga en el sistema.',
      fecha_emision: '2026-05-12',
    },
  },
  {
    categoryId: 'cat-oficios',
    code: 'OFI-2026-0163',
    title: 'Notificación de hallazgo documental',
    sender: 'Unidad de Auditoría Interna',
    documentDate: '2026-05-21',
    tags: ['auditoría', 'hallazgo'],
    metadata: {
      numero_oficio: 'OFI-2026-0163',
      remitente: 'Unidad de Auditoría Interna',
      destinatario: 'Jefatura del Departamento de Archivo',
      asunto: 'Notificar hallazgo sobre documentos sin respaldo digital en el archivo histórico.',
      fecha_emision: '2026-05-21',
    },
  },
  {
    categoryId: 'cat-oficios',
    code: 'OFI-2026-0171',
    title: 'Solicitud de credenciales de acceso al sistema',
    sender: 'Talento Humano',
    documentDate: '2026-06-02',
    tags: ['accesos', 'seguridad'],
    metadata: {
      numero_oficio: 'OFI-2026-0171',
      remitente: 'Talento Humano',
      destinatario: 'Administración del sistema SIGED',
      asunto: 'Solicitar la creación de credenciales para dos nuevos operadores del archivo.',
      fecha_emision: '2026-06-02',
    },
  },
  {
    categoryId: 'cat-denuncias',
    code: 'DEN-2026-0088',
    title: 'Denuncia por hurto de equipo de cómputo',
    sender: 'María Rodríguez',
    documentDate: '2026-04-18',
    tags: ['hurto', 'equipos'],
    metadata: {
      numero_denuncia: 'DEN-2026-0088',
      denunciante: 'María Rodríguez',
      cedula: 'V-14.882.301',
      delito: 'Hurto',
      descripcion:
        'La denunciante reporta la sustracción de un equipo portátil desde su oficina durante el fin de semana.',
    },
  },
  {
    categoryId: 'cat-denuncias',
    code: 'DEN-2026-0091',
    title: 'Denuncia por conflicto vecinal',
    sender: 'Carlos Pérez',
    documentDate: '2026-04-25',
    tags: ['conflicto', 'mediación'],
    metadata: {
      numero_denuncia: 'DEN-2026-0091',
      denunciante: 'Carlos Pérez',
      cedula: 'V-11.204.776',
      delito: 'Conflicto vecinal',
      descripcion:
        'Se reportan reiteradas perturbaciones y amenazas entre vecinos de la misma comunidad.',
    },
  },
  {
    categoryId: 'cat-denuncias',
    code: 'DEN-2026-0097',
    title: 'Denuncia por extravío de documentos personales',
    sender: 'Ana Gómez',
    documentDate: '2026-05-06',
    tags: ['extravío', 'documentos'],
    metadata: {
      numero_denuncia: 'DEN-2026-0097',
      denunciante: 'Ana Gómez',
      cedula: 'V-19.443.210',
      delito: 'Otro',
      descripcion: 'La ciudadana reporta el extravío de su carpeta de documentos personales.',
    },
  },
  {
    categoryId: 'cat-denuncias',
    code: 'DEN-2026-0075',
    title: 'Denuncia desestimada por falta de competencia',
    sender: 'Luis Herrera',
    documentDate: '2026-03-12',
    tags: ['desestimada'],
    metadata: {
      numero_denuncia: 'DEN-2026-0075',
      denunciante: 'Luis Herrera',
      cedula: 'V-16.332.918',
      delito: 'Otro',
      descripcion: 'Caso remitido a otra jurisdicción por falta de competencia territorial.',
    },
    deleted: true,
    deletedAt: '2026-04-02T10:20:00.000Z',
  },
  {
    categoryId: 'cat-expedientes',
    code: 'EXP-2025-0311',
    title: 'Expediente administrativo del caso 2025-311',
    sender: 'Fiscalía Tercera',
    documentDate: '2025-11-14',
    tags: ['archivado', '2025'],
    metadata: {
      numero_expediente: 'EXP-2025-0311',
      investigado: 'Reservado',
      fiscalia: 'Fiscalía Tercera',
      estado_procesal: 'Archivado',
      observaciones: 'Expediente archivado conforme a la normativa vigente.',
    },
  },
  {
    categoryId: 'cat-expedientes',
    code: 'EXP-2026-0042',
    title: 'Expediente de investigación del caso 2026-042',
    sender: 'Fiscalía Segunda',
    documentDate: '2026-02-09',
    tags: ['investigación', 'prioridad-alta'],
    metadata: {
      numero_expediente: 'EXP-2026-0042',
      investigado: 'Reservado',
      fiscalia: 'Fiscalía Segunda',
      estado_procesal: 'En investigación',
      observaciones: 'Se solicita celeridad en la remisión de actuaciones.',
    },
  },
  {
    categoryId: 'cat-expedientes',
    code: 'EXP-2026-0057',
    title: 'Expediente disciplinario interno',
    sender: 'Oficina de Control de Gestión',
    documentDate: '2026-03-17',
    tags: ['disciplinario', 'interno'],
    metadata: {
      numero_expediente: 'EXP-2026-0057',
      investigado: 'Reservado',
      fiscalia: 'Control de Gestión',
      estado_procesal: 'Cerrado',
      observaciones: 'Culminado con acta de cierre firmada por las partes.',
    },
  },
  {
    categoryId: 'cat-actas',
    code: 'ACT-2026-0033',
    title: 'Acta de entrega del archivo físico',
    sender: 'Departamento de Archivo y Registro',
    documentDate: '2026-04-22',
    tags: ['entrega', 'inventario'],
    metadata: {
      numero_acta: 'ACT-2026-0033',
      tipo: 'Entrega',
      participantes: 'Jefatura del Archivo, Operador entrante y Auditoría Interna.',
      contenido:
        'Se deja constancia de la entrega de 1.240 expedientes organizados por año y categoría.',
    },
  },
  {
    categoryId: 'cat-actas',
    code: 'ACT-2026-0039',
    title: 'Acta de reunión técnica de levantamiento',
    sender: 'Equipo de proyecto',
    documentDate: '2026-05-08',
    tags: ['requerimientos', 'reunión'],
    metadata: {
      numero_acta: 'ACT-2026-0039',
      tipo: 'Administrativa',
      participantes: 'Analista de sistemas, jefatura del archivo y dos operadores.',
      contenido:
        'Se validaron los campos obligatorios del registro documental y el flujo de borrado lógico.',
    },
  },
  {
    categoryId: 'cat-actas',
    code: 'ACT-2026-0044',
    title: 'Acta de capacitación al personal',
    sender: 'Equipo de proyecto',
    documentDate: '2026-06-18',
    tags: ['capacitación', 'adopción'],
    metadata: {
      numero_acta: 'ACT-2026-0044',
      tipo: 'Capacitación',
      participantes: 'Seis operadores administrativos y el equipo de proyecto.',
      contenido:
        'Jornada de capacitación sobre digitalización, carga de metadatos y búsqueda de expedientes.',
    },
  },
  {
    categoryId: 'cat-informes',
    code: 'INF-2026-0012',
    title: 'Informe mensual de gestión documental — abril',
    sender: 'Departamento de Archivo y Registro',
    documentDate: '2026-05-02',
    tags: ['mensual', 'métricas'],
    metadata: {
      numero_informe: 'INF-2026-0012',
      area: 'Archivo y Registro',
      periodo: 'Abril 2026',
      resumen:
        'Se procesaron 312 documentos, con un tiempo promedio de localización de 4 minutos.',
    },
  },
  {
    categoryId: 'cat-informes',
    code: 'INF-2026-0018',
    title: 'Informe de pruebas de integridad del sistema',
    sender: 'Equipo de proyecto',
    documentDate: '2026-05-30',
    tags: ['pruebas', 'integridad'],
    metadata: {
      numero_informe: 'INF-2026-0018',
      area: 'Calidad de software',
      periodo: 'Mayo 2026',
      resumen:
        'Se ejecutaron 42 casos de prueba; el borrado lógico preservó el 100 % de los registros.',
    },
  },
  {
    categoryId: 'cat-informes',
    code: 'INF-2026-0021',
    title: 'Informe de métricas de recuperación documental',
    sender: 'Equipo de proyecto',
    documentDate: '2026-06-24',
    tags: ['métricas', 'impacto'],
    metadata: {
      numero_informe: 'INF-2026-0021',
      area: 'Mejora continua',
      periodo: 'Junio 2026',
      resumen:
        'La búsqueda indexada redujo el tiempo de localización de horas a menos de 10 segundos.',
    },
  },
  {
    categoryId: 'cat-correspondencia',
    code: 'COR-2026-0204',
    title: 'Comunicación de la Alcaldía sobre digitalización',
    sender: 'Alcaldía del Municipio',
    documentDate: '2026-04-10',
    tags: ['externo', 'digitalización'],
    metadata: {
      referencia: 'ALC-2026-0204',
      remitente: 'Alcaldía del Municipio',
      destinatario: 'Dirección General',
      fecha_recepcion: '2026-04-10',
      asunto: 'Manifestar interés en el proceso de digitalización del archivo institucional.',
    },
  },
  {
    categoryId: 'cat-correspondencia',
    code: 'COR-2026-0211',
    title: 'Circular interna de resguardo documental',
    sender: 'Dirección General',
    documentDate: '2026-04-29',
    tags: ['circular', 'normativa'],
    metadata: {
      referencia: 'CIR-2026-0211',
      remitente: 'Dirección General',
      destinatario: 'Todas las unidades',
      fecha_recepcion: '2026-04-29',
      asunto: 'Establecer lineamientos para el resguardo y préstamo de expedientes.',
    },
  },
  {
    categoryId: 'cat-correspondencia',
    code: 'COR-2026-0219',
    title: 'Notificación de auditoría externa',
    sender: 'Contraloría Municipal',
    documentDate: '2026-05-15',
    tags: ['auditoría', 'externo'],
    metadata: {
      referencia: 'CON-2026-0219',
      remitente: 'Contraloría Municipal',
      destinatario: 'Dirección General',
      fecha_recepcion: '2026-05-15',
      asunto: 'Notificar el inicio de auditoría sobre la gestión documental del ejercicio 2025.',
    },
  },
  {
    categoryId: 'cat-oficios',
    code: 'OFI-2026-0129',
    title: 'Oficio duplicado — solicitud de inventario',
    sender: 'Dirección de Gestión Administrativa',
    documentDate: '2026-04-15',
    tags: ['duplicado'],
    metadata: {
      numero_oficio: 'OFI-2026-0129',
      remitente: 'Dirección de Gestión Administrativa',
      destinatario: 'Departamento de Archivo y Registro',
      asunto: 'Copia duplicada de la solicitud de inventario ya registrada.',
      fecha_emision: '2026-04-15',
    },
    deleted: true,
    deletedAt: '2026-05-06T14:05:00.000Z',
  },
]

function makePdf(
  item: SeedDoc,
  category: Category,
  JsPDF: typeof import('jspdf').jsPDF,
): Blob {
  const pdf = new JsPDF({ unit: 'pt', format: 'a4' })
  const margin = 56

  pdf.setFillColor(11, 18, 32)
  pdf.rect(0, 0, 595, 88, 'F')
  pdf.setTextColor(255, 255, 255)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(17)
  pdf.text('SIGED', margin, 40)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8.5)
  pdf.setTextColor(170, 195, 235)
  pdf.text(
    'Sistema Integral de Gestión Documental · Documento de demostración',
    margin,
    58,
  )

  pdf.setTextColor(15, 23, 42)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(14)
  const titleLines = pdf.splitTextToSize(item.title, 480)
  pdf.text(titleLines, margin, 132)

  let y = 132 + titleLines.length * 18 + 18

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  const rows: Array<[string, string]> = [
    ['Código', item.code],
    ['Categoría', category.name],
    ['Fecha del documento', item.documentDate],
    ['Remitente', item.sender],
  ]
  for (const fieldDefinition of category.fields) {
    const value = item.metadata[fieldDefinition.key]
    if (value && !rows.some(([label]) => label === fieldDefinition.label)) {
      rows.push([fieldDefinition.label, value])
    }
  }

  for (const [label, value] of rows) {
    pdf.setTextColor(100, 116, 139)
    pdf.setFontSize(8.5)
    pdf.text(label.toUpperCase(), margin, y)
    pdf.setTextColor(15, 23, 42)
    pdf.setFontSize(10)
    const lines = pdf.splitTextToSize(value, 380)
    pdf.text(lines, margin + 120, y)
    y += Math.max(18, lines.length * 13 + 6)
  }

  pdf.setDrawColor(226, 232, 240)
  pdf.line(margin, 760, 595 - margin, 760)
  pdf.setTextColor(148, 163, 184)
  pdf.setFontSize(8)
  pdf.text('Documento generado automáticamente con fines de demostración.', margin, 778)
  pdf.text('SIGED · v1.0', 595 - margin - 52, 778)

  return pdf.output('blob')
}

function isoAt(date: string, hour: number): string {
  return new Date(`${date}T${String(hour).padStart(2, '0')}:15:00.000Z`).toISOString()
}

export async function seedDemoData(): Promise<void> {
  const seededAt = new Date().toISOString()
  const operator = 'Operador Demo'
  const { jsPDF: JsPDF } = await import('jspdf')

  await db.transaction(
    'rw',
    db.categories,
    db.documents,
    db.audit,
    db.settings,
    async () => {
      await db.categories.bulkPut(SEED_CATEGORIES)

      for (let index = 0; index < SEED_DOCUMENTS.length; index += 1) {
        const item = SEED_DOCUMENTS[index]
        const category = SEED_CATEGORIES.find((entry) => entry.id === item.categoryId)
        if (!category) continue

        const originalName = `${item.code.toLowerCase()}.pdf`
        const fileName = buildFileName({
          code: item.code,
          title: item.title,
          sender: item.sender,
          documentDate: item.documentDate,
          originalName,
        })
        const blob = makePdf(item, category, JsPDF)
        const createdAtIso = isoAt(item.documentDate, 8 + (index % 8))

        const document: DocRecord = {
          id: `doc-${item.code.toLowerCase()}`,
          code: item.code,
          title: item.title,
          categoryId: item.categoryId,
          documentDate: item.documentDate,
          sender: item.sender,
          tags: item.tags,
          metadata: item.metadata,
          fileName,
          originalName,
          mimeType: 'application/pdf',
          size: blob.size,
          blob,
          status: item.deleted ? 'deleted' : 'active',
          createdAt: createdAtIso,
          updatedAt: createdAtIso,
          deletedAt: item.deletedAt ?? null,
          createdBy: operator,
        }

        await db.documents.put(document)

        await db.audit.put({
          id: crypto.randomUUID(),
          at: createdAtIso,
          actor: operator,
          action: 'create',
          entity: 'document',
          entityId: document.id,
          detail: `Registró el documento ${document.code}`,
        })

        if (item.deleted && item.deletedAt) {
          await db.audit.put({
            id: crypto.randomUUID(),
            at: item.deletedAt,
            actor: operator,
            action: 'soft_delete',
            entity: 'document',
            entityId: document.id,
            detail: `Envió a papelera el documento ${document.code}`,
          })
        }
      }

      await db.settings.bulkPut([
        { key: 'institution', value: 'Institución de Demostración' },
        { key: 'operator', value: operator },
        { key: 'seededAt', value: seededAt },
        { key: 'lastBackupAt', value: '' },
      ])

      await db.audit.put({
        id: crypto.randomUUID(),
        at: seededAt,
        actor: operator,
        action: 'seed',
        entity: 'system',
        entityId: 'demo',
        detail: `Cargó los datos de demostración: ${SEED_CATEGORIES.length} categorías y ${SEED_DOCUMENTS.length} documentos`,
      })
    },
  )
}

export async function ensureSeed(): Promise<void> {
  const seededAt = await db.settings.get('seededAt')
  if (seededAt?.value) return

  await db.transaction(
    'rw',
    db.categories,
    db.documents,
    db.audit,
    db.settings,
    async () => {
      await db.documents.clear()
      await db.categories.clear()
      await db.audit.clear()
      await db.settings.clear()
    },
  )

  await seedDemoData()
}

export async function resetDemoData(): Promise<void> {
  await db.transaction(
    'rw',
    db.categories,
    db.documents,
    db.audit,
    db.settings,
    async () => {
      await db.documents.clear()
      await db.categories.clear()
      await db.audit.clear()
      await db.settings.clear()
    },
  )
  await seedDemoData()
  await logAudit({
    actor: (await db.settings.get('operator'))?.value ?? 'Operador',
    action: 'reset',
    entity: 'system',
    entityId: 'demo',
    detail: 'Restableció los datos de demostración',
  })
}
