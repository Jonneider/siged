/**
 * Normalización de nombres de archivo.
 *
 * Regla de negocio RN-03: todo documento almacenado debe seguir el patrón
 * `CODIGO_REMITENTE_FECHA.ext`, sin acentos, espacios ni caracteres especiales,
 * para garantizar ordenamiento y compatibilidad entre sistemas operativos.
 */

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function sanitizeCode(code: string): string {
  return code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
}

export interface FileNameInput {
  code: string
  title: string
  sender: string
  documentDate: string
  originalName: string
}

export function buildFileName({
  code,
  title,
  sender,
  documentDate,
  originalName,
}: FileNameInput): string {
  const extension = /\.([a-z0-9]+)$/i.exec(originalName)?.[1]?.toLowerCase() ?? 'pdf'
  const safeCode = sanitizeCode(code) || 'SIN-CODIGO'
  const descriptor = slugify(sender || title).slice(0, 48).replace(/-+$/g, '')
  const date = /^\d{4}-\d{2}-\d{2}$/.test(documentDate)
    ? documentDate
    : new Date().toISOString().slice(0, 10)

  return descriptor
    ? `${safeCode}_${descriptor}_${date}.${extension}`
    : `${safeCode}_${date}.${extension}`
}

export function suggestCode(prefix: string, sequence: number): string {
  const year = new Date().getFullYear()
  return `${sanitizeCode(prefix)}-${year}-${String(sequence).padStart(4, '0')}`
}
