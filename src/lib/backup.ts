import { db, logAudit } from './db'
import type { AuditEntry, Category, DocRecord } from './types'
import { downloadBlob, todayISO } from './utils'

export const BACKUP_SCHEMA = 'siged-backup@1'

type SerializedDocument = Omit<DocRecord, 'blob'> & {
  blobBase64?: string
  blobType?: string
}

export interface BackupFile {
  schema: typeof BACKUP_SCHEMA
  exportedAt: string
  institution: string
  categories: Category[]
  documents: SerializedDocument[]
  audit: AuditEntry[]
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      resolve(result.includes(',') ? result.split(',')[1] : result)
    }
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer el archivo'))
    reader.readAsDataURL(blob)
  })
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return new Blob([bytes], { type: mimeType })
}

export async function exportBackup(): Promise<Blob> {
  const [categories, documents, audit, institutionRow] = await Promise.all([
    db.categories.toArray(),
    db.documents.toArray(),
    db.audit.toArray(),
    db.settings.get('institution'),
  ])

  const serialized: SerializedDocument[] = []
  for (const document of documents) {
    const { blob, ...rest } = document
    serialized.push({
      ...rest,
      blobBase64: blob ? await blobToBase64(blob) : undefined,
      blobType: blob?.type,
    })
  }

  const payload: BackupFile = {
    schema: BACKUP_SCHEMA,
    exportedAt: new Date().toISOString(),
    institution: institutionRow?.value ?? 'Institución',
    categories,
    documents: serialized,
    audit,
  }

  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
}

export async function downloadBackup(): Promise<string> {
  const blob = await exportBackup()
  const fileName = `siged-respaldo-${todayISO()}.json`
  downloadBlob(blob, fileName)
  await db.settings.put({ key: 'lastBackupAt', value: new Date().toISOString() })
  await logAudit({
    actor: (await db.settings.get('operator'))?.value ?? 'Operador',
    action: 'export',
    entity: 'system',
    entityId: fileName,
    detail: `Exportó un respaldo completo (${formatCount(blob.size)})`,
  })
  return fileName
}

function formatCount(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}

export async function importBackup(file: File): Promise<{ documents: number; categories: number }> {
  const text = await file.text()
  let parsed: BackupFile
  try {
    parsed = JSON.parse(text) as BackupFile
  } catch {
    throw new Error('El archivo no contiene JSON válido.')
  }

  if (parsed.schema !== BACKUP_SCHEMA) {
    throw new Error('El respaldo no corresponde al esquema de SIGED (siged-backup@1).')
  }
  if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.documents)) {
    throw new Error('El respaldo está incompleto: faltan categorías o documentos.')
  }

  const documents: DocRecord[] = parsed.documents.map((item) => {
    const { blobBase64, blobType, ...rest } = item
    return {
      ...rest,
      blob: blobBase64 ? base64ToBlob(blobBase64, blobType || 'application/pdf') : undefined,
    }
  })

  await db.transaction('rw', db.categories, db.documents, db.audit, db.settings, async () => {
    await db.categories.clear()
    await db.documents.clear()
    await db.audit.clear()
    await db.categories.bulkPut(parsed.categories)
    await db.documents.bulkPut(documents)
    if (Array.isArray(parsed.audit) && parsed.audit.length > 0) {
      await db.audit.bulkPut(parsed.audit)
    }
    await db.settings.put({ key: 'institution', value: parsed.institution || 'Institución' })
  })

  await logAudit({
    actor: (await db.settings.get('operator'))?.value ?? 'Operador',
    action: 'import',
    entity: 'system',
    entityId: file.name,
    detail: `Restauró un respaldo con ${documents.length} documentos y ${parsed.categories.length} categorías`,
  })

  return { documents: documents.length, categories: parsed.categories.length }
}

export function documentsToCSV(documents: DocRecord[], categories: Category[]): string {
  const categoryName = new Map(categories.map((category) => [category.id, category.name]))
  const rows: Array<Array<string | number>> = [
    ['Código', 'Título', 'Categoría', 'Fecha', 'Remitente', 'Estado', 'Archivo', 'Etiquetas'],
  ]
  for (const document of documents) {
    rows.push([
      document.code,
      document.title,
      categoryName.get(document.categoryId) ?? '—',
      document.documentDate,
      document.sender,
      document.status === 'active' ? 'Activo' : 'Eliminado',
      document.fileName,
      document.tags.join(' | '),
    ])
  }
  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
}
