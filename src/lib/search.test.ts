import { describe, expect, it } from 'vitest'
import { createSearchIndex, searchIds } from './search'
import type { DocRecord } from './types'

function makeDocument(overrides: Partial<DocRecord>): DocRecord {
  return {
    id: 'doc-1',
    code: 'OFI-2026-0142',
    title: 'Solicitud de actualización del inventario archivístico',
    categoryId: 'cat-oficios',
    documentDate: '2026-05-04',
    sender: 'Dirección de Gestión Administrativa',
    tags: ['inventario', 'digitalización'],
    metadata: { numero_oficio: 'OFI-2026-0142', asunto: 'Actualizar inventario' },
    fileName: 'OFI-2026-0142_direccion-de-gestion-administrativa_2026-05-04.pdf',
    originalName: 'oficio.pdf',
    mimeType: 'application/pdf',
    size: 2048,
    status: 'active',
    createdAt: '2026-05-04T08:15:00.000Z',
    updatedAt: '2026-05-04T08:15:00.000Z',
    deletedAt: null,
    createdBy: 'Operador Demo',
    ...overrides,
  }
}

describe('búsqueda indexada', () => {
  const documents = [
    makeDocument({}),
    makeDocument({
      id: 'doc-2',
      code: 'DEN-2026-0088',
      title: 'Denuncia por hurto de equipo de cómputo',
      categoryId: 'cat-denuncias',
      sender: 'María Rodríguez',
      tags: ['hurto'],
      metadata: { delito: 'Hurto' },
    }),
  ]

  const index = createSearchIndex(documents)

  it('devuelve null cuando la consulta está vacía', () => {
    expect(searchIds(index, '   ')).toBeNull()
  })

  it('encuentra por palabra del título', () => {
    expect(searchIds(index, 'inventario')).toContain('doc-1')
  })

  it('encuentra por código', () => {
    expect(searchIds(index, 'DEN-2026-0088')).toContain('doc-2')
  })

  it('encuentra por metadatos y etiquetas', () => {
    expect(searchIds(index, 'hurto')).toContain('doc-2')
  })
})
