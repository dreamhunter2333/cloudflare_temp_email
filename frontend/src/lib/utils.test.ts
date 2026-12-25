import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('merges conditional class names', () => {
    expect(cn('tw:px-2', false && 'tw:hidden', 'tw:py-1')).toBe('tw:px-2 tw:py-1')
  })

  it('resolves conflicting prefixed tailwind utility classes', () => {
    expect(cn('tw:px-2 tw:py-1', 'tw:px-4')).toBe('tw:py-1 tw:px-4')
    expect(cn('tw:h-9 tw:px-3.5', 'tw:h-auto tw:p-0')).toBe('tw:h-auto tw:p-0')
  })
})
