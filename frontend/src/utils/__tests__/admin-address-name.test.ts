import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_ADDRESS_REGEX, generateRandomAddressName } from '../admin-address-name.js'

afterEach(() => vi.restoreAllMocks())

describe('admin random address names', () => {
  it('keeps the requested random length and validates the combined name', () => {
    expect(generateRandomAddressName(8, DEFAULT_ADDRESS_REGEX, 'team')).toMatch(/^[a-z]{8}$/)
    expect(generateRandomAddressName(28, DEFAULT_ADDRESS_REGEX, 'team')).toBe('')
    expect(generateRandomAddressName(8, DEFAULT_ADDRESS_REGEX, 'team-')).toBe('')
  })

  it('uses a restrictive character set without shortening the generated name', () => {
    expect(generateRandomAddressName(30, /[^ab]/g)).toMatch(/^[ab]{30}$/)
  })

  it('can use a letter rejected in isolation when the complete name is valid', () => {
    vi.spyOn(crypto, 'getRandomValues').mockReturnValueOnce(new Uint32Array([0, 0]))
      .mockReturnValueOnce(new Uint32Array([Math.ceil(2 ** 32 / 26), 0]))

    expect(generateRandomAddressName(2, /^a|^[b-z]{2,}$/g)).toBe('ba')
  })

  it('skips names already used in the same batch and detects exhaustion', () => {
    const names = new Set(['a'])
    expect(generateRandomAddressName(1, /[^ab]/g, '', names)).toBe('b')
    names.add('b')
    expect(generateRandomAddressName(1, /[^ab]/g, '', names)).toBe('')
  })
})
