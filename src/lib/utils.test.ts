import { describe, expect, it } from 'vitest'
import { formatBytes, initials, toCSV } from './utils'

describe('formatBytes', () => {
  it('formatea cero', () => {
    expect(formatBytes(0)).toBe('0 B')
  })

  it('formatea kilobytes con un decimal', () => {
    expect(formatBytes(2048)).toBe('2.0 KB')
  })

  it('formatea megabytes sin decimales cuando el valor es alto', () => {
    expect(formatBytes(15 * 1024 * 1024)).toBe('15 MB')
  })
})

describe('toCSV', () => {
  it('escapa comas y comillas', () => {
    expect(toCSV([['a', 'b,c'], ['d', 'e"f']])).toBe('a,"b,c"\r\nd,"e""f"')
  })
})

describe('initials', () => {
  it('toma las dos primeras iniciales', () => {
    expect(initials('Jonneider Almeida')).toBe('JA')
  })
})
