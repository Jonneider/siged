import Dexie, { type Table } from 'dexie'
import type { AuditEntry, Category, DocRecord, SettingRow } from './types'

export class SigedDatabase extends Dexie {
  documents!: Table<DocRecord, string>
  categories!: Table<Category, string>
  audit!: Table<AuditEntry, string>
  settings!: Table<SettingRow, string>

  constructor() {
    super('siged-db')
    this.version(1).stores({
      documents:
        'id, code, title, categoryId, status, documentDate, createdAt, updatedAt, *tags',
      categories: 'id, name, code',
      audit: 'id, at, action, entity, entityId',
      settings: 'key',
    })
  }
}

export const db = new SigedDatabase()

export async function getSetting(key: string): Promise<string | null> {
  const row = await db.settings.get(key)
  return row?.value ?? null
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db.settings.put({ key, value })
}

export async function logAudit(
  entry: Omit<AuditEntry, 'id' | 'at'> & { at?: string },
): Promise<void> {
  await db.audit.add({
    id: crypto.randomUUID(),
    at: entry.at ?? new Date().toISOString(),
    actor: entry.actor,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId,
    detail: entry.detail,
  })
}
