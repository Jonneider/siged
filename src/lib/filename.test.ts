import { describe, expect, it } from 'vitest'
import { buildFileName, sanitizeCode, slugify, suggestCode } from './filename'

describe('slugify', () => {
  it('elimina acentos y normaliza a kebab-case', () => {
    expect(slugify('Dirección de Gestión Administrativa')).toBe(
      'direccion-de-gestion-administrativa',
    )
  })

  it('elimina símbolos y colapsa separadores', () => {
    expect(slugify('  Oficio N° 142/2026 ')).toBe('oficio-n-142-2026')
  })

  it('convierte la eñe en n', () => {
    expect(slugify('Ñandú')).toBe('nandu')
  })
})

describe('sanitizeCode', () => {
  it('pasa a mayúsculas y reemplaza caracteres inválidos', () => {
    expect(sanitizeCode('ofi 2026/001')).toBe('OFI-2026-001')
  })

  it('devuelve cadena vacía si no hay contenido válido', () => {
    expect(sanitizeCode('   ')).toBe('')
  })
})

describe('buildFileName', () => {
  it('aplica el patrón CODIGO_REMITENTE_FECHA.ext', () => {
    expect(
      buildFileName({
        code: 'OFI-2026-0142',
        title: 'Solicitud de inventario',
        sender: 'Dirección de Gestión',
        documentDate: '2026-05-04',
        originalName: 'documento.PDF',
      }),
    ).toBe('OFI-2026-0142_direccion-de-gestion_2026-05-04.pdf')
  })

  it('usa el título cuando no hay remitente', () => {
    expect(
      buildFileName({
        code: 'ACT-2026-0033',
        title: 'Acta de entrega',
        sender: '',
        documentDate: '2026-04-22',
        originalName: 'acta.pdf',
      }),
    ).toBe('ACT-2026-0033_acta-de-entrega_2026-04-22.pdf')
  })

  it('sustituye una fecha inválida por la fecha actual', () => {
    const fileName = buildFileName({
      code: 'DEN-2026-0001',
      title: 'Denuncia',
      sender: 'Ciudadano',
      documentDate: 'fecha-invalida',
      originalName: 'denuncia.pdf',
    })
    expect(fileName).toMatch(/^DEN-2026-0001_ciudadano_\d{4}-\d{2}-\d{2}\.pdf$/)
  })
})

describe('suggestCode', () => {
  it('genera un código con prefijo, año y secuencia de cuatro dígitos', () => {
    expect(suggestCode('ofi', 7)).toMatch(/^OFI-\d{4}-0007$/)
  })
})
