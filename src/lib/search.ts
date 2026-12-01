import MiniSearch from 'minisearch'
import type { DocRecord } from './types'

export interface SearchDoc {
  id: string
  title: string
  code: string
  sender: string
  tags: string
  metaText: string
}

export function createSearchIndex(documents: DocRecord[]): MiniSearch<SearchDoc> {
  const index = new MiniSearch<SearchDoc>({
    fields: ['title', 'code', 'sender', 'tags', 'metaText'],
    storeFields: ['id'],
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { code: 2.5, title: 2, sender: 1.2 },
    },
  })

  index.addAll(
    documents.map((document) => ({
      id: document.id,
      title: document.title,
      code: document.code,
      sender: document.sender,
      tags: document.tags.join(' '),
      metaText: Object.values(document.metadata).join(' '),
    })),
  )

  return index
}

export function searchIds(index: MiniSearch<SearchDoc>, query: string): string[] | null {
  const trimmed = query.trim()
  if (!trimmed) return null
  return index.search(trimmed).map((result) => String(result.id))
}
