export type FieldType = 'text' | 'textarea' | 'date' | 'number' | 'select'

export interface CategoryField {
  id: string
  key: string
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  options?: string[]
}

export interface Category {
  id: string
  name: string
  code: string
  color: string
  description: string
  fields: CategoryField[]
  createdAt: string
}

export type DocumentStatus = 'active' | 'deleted'

export interface DocRecord {
  id: string
  code: string
  title: string
  categoryId: string
  documentDate: string
  sender: string
  tags: string[]
  metadata: Record<string, string>
  fileName: string
  originalName: string
  mimeType: string
  size: number
  blob?: Blob
  status: DocumentStatus
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
  createdBy: string
}

export type AuditAction =
  | 'create'
  | 'update'
  | 'soft_delete'
  | 'restore'
  | 'purge'
  | 'import'
  | 'export'
  | 'seed'
  | 'reset'
  | 'category_create'
  | 'category_update'
  | 'category_delete'

export interface AuditEntry {
  id: string
  at: string
  actor: string
  action: AuditAction
  entity: 'document' | 'category' | 'system'
  entityId: string
  detail: string
}

export interface SettingRow {
  key: string
  value: string
}

export interface AppSettings {
  institution: string
  operator: string
  seededAt: string
  lastBackupAt: string
}
