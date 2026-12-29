// @vitest-environment jsdom

import { createApp, defineComponent, h, nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { isAddressExpiredAt, resolveExpiryPayload, utcToLocalDate } from '../index'
import { renderAddressExpiryCell, useNowMs } from '../address-expiry-cell'
import { I18N_MESSAGES } from '../../i18n/messages'

const mockApiFetch = vi.fn()
const mockMessageError = vi.fn()

vi.mock('naive-ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('naive-ui')>()
  return {
    ...actual,
    useMessage: () => ({ error: mockMessageError, success: vi.fn() }),
  }
})

vi.mock('../../api', () => ({
  api: {
    fetch: mockApiFetch,
  },
}))

vi.mock('../../views/admin/BatchExportModal.vue', () => ({
  default: defineComponent({
    name: 'BatchExportModal',
    render: () => null,
  }),
}))

const stubComponent = (tag: string, propsToAttrs = false) => defineComponent({
  name: tag,
  inheritAttrs: false,
  props: {
    disabled: Boolean,
    loading: Boolean,
    value: null,
    show: Boolean,
  },
  emits: ['click', 'update:value', 'update:show'],
  setup(props, { slots, emit, attrs }) {
    return () => h(tag, {
      ...attrs,
      ...(propsToAttrs ? { disabled: props.disabled } : {}),
      onClick: (e: MouseEvent) => {
        if (!props.disabled) emit('click', e)
      },
    }, slots.default?.())
  },
})

describe('resolveExpiryPayload', () => {
  it('returns empty object for never mode and non-own keys', () => {
    expect(resolveExpiryPayload('never', null, 1_700_000_000_000)).toEqual({})
    expect(resolveExpiryPayload('__proto__', null, 1_700_000_000_000)).toEqual({})
    expect(resolveExpiryPayload('constructor', null, 1_700_000_000_000)).toEqual({})
  })

  it('returns an ISO expiresAt for each preset', () => {
    const expectedPresets: [string, number][] = [
      ['1h', 3600],
      ['24h', 86400],
      ['3d', 259200],
      ['7d', 604800],
      ['30d', 2592000],
    ]
    for (const [mode, seconds] of expectedPresets) {
      expect(resolveExpiryPayload(mode, null, 1_700_000_000_000)).toEqual({
        expiresAt: new Date(1_700_000_000_000 + seconds * 1000).toISOString(),
      })
    }
  })

  it('returns null when custom mode has missing, out-of-range, or past/same-second timestamp', () => {
    const now = 1_700_000_000_500
    expect(resolveExpiryPayload('custom', null, now)).toBeNull()
    expect(resolveExpiryPayload('custom', undefined, now)).toBeNull()
    expect(resolveExpiryPayload('custom', now + 200, now)).toBeNull()
    expect(resolveExpiryPayload('custom', now - 5_000, now)).toBeNull()
    expect(resolveExpiryPayload('custom', 8_640_000_000_000_001, now)).toBeNull()
  })

  it('returns ISO expiresAt when custom timestamp is in a future UTC second', () => {
    const now = 1_700_000_000_000
    const future = now + 60_000
    expect(resolveExpiryPayload('custom', future, now)).toEqual({
      expiresAt: new Date(future).toISOString(),
    })
  })
})

describe('BatchCreate expiry validation', () => {
  let container: HTMLElement

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-18T10:00:00Z'))
    mockApiFetch.mockReset()
    mockMessageError.mockReset()
    vi.stubGlobal('useMessage', () => ({ error: mockMessageError, success: vi.fn() }))
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  afterEach(() => {
    container.remove()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  const mountBatchCreate = async (options: Record<string, unknown>) => {
    const { default: BatchCreate } = await import('../../views/admin/BatchCreate.vue')
    const i18n = createI18n({ legacy: false, locale: 'en', messages: I18N_MESSAGES })
    const app = createApp({
      render: () => h(BatchCreate, {
        options,
        addressRegex: /[^a-z0-9]/g,
        disabled: false,
      }),
    })
    app.use(i18n)
    app.component('BatchExportModal', stubComponent('div'))
    app.component('n-form-item-row', stubComponent('div'))
    app.component('n-input-number', stubComponent('input'))
    app.component('n-button', stubComponent('button', true))
    app.component('n-alert', defineComponent({
      name: 'NAlert',
      render() {
        return h('div', { 'data-testid': 'batch-alert' }, this.$slots.default?.())
      },
    }))
    app.component('n-space', stubComponent('div'))
    app.mount(container)
    await nextTick()
    return app
  }

  it('rejects empty or stale custom expiresAt without calling /admin/new_address', async () => {
    const appEmpty = await mountBatchCreate({
      enablePrefix: true,
      enableRandomSubdomain: false,
      domain: 'example.com',
      expiryMode: 'custom',
      customExpiresAt: null,
    })
    const createBtnEmpty = Array.from(container.querySelectorAll('button'))
      .find((btn) => btn.textContent?.includes('Create batch'))!
    createBtnEmpty.click()
    await nextTick()

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(mockMessageError).toHaveBeenCalledTimes(1)
    expect(container.textContent).toContain('Please select a valid future expiration date & time')
    appEmpty.unmount()

    const staleTime = Date.now() + 30_000
    vi.advanceTimersByTime(60_000)

    const appStale = await mountBatchCreate({
      enablePrefix: true,
      enableRandomSubdomain: false,
      domain: 'example.com',
      expiryMode: 'custom',
      customExpiresAt: staleTime,
    })
    const createBtnStale = Array.from(container.querySelectorAll('button'))
      .find((btn) => btn.textContent?.includes('Create batch'))!
    createBtnStale.click()
    await nextTick()

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(mockMessageError).toHaveBeenCalledTimes(2)
    expect(container.textContent).toContain('Please select a valid future expiration date & time')
    appStale.unmount()
  })

  it('stops mid-batch if custom expiresAt becomes stale during execution', async () => {
    const deadline = Date.now() + 2_000
    mockApiFetch.mockImplementationOnce(async () => {
      vi.advanceTimersByTime(5_000)
      return { address: 'a@example.com', jwt: 'jwt-1' }
    })

    const app = await mountBatchCreate({
      enablePrefix: false,
      enableRandomSubdomain: false,
      domain: 'example.com',
      expiryMode: 'custom',
      customExpiresAt: deadline,
    })
    const createBtn = Array.from(container.querySelectorAll('button'))
      .find((btn) => btn.textContent?.includes('Create batch'))!
    createBtn.click()
    await vi.waitFor(() => {
      expect(container.textContent).toContain('Please select a valid future expiration date & time')
    })

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    expect(JSON.parse(mockApiFetch.mock.calls[0][1].body).expiresAt).toBe(new Date(deadline).toISOString())
    app.unmount()
  })
})

describe('isAddressExpiredAt & renderAddressExpiryCell', () => {
  it('parses SQLite UTC and ISO timestamps against nowMs', () => {
    const nowMs = Date.parse('2026-11-22T10:00:00.000Z')
    expect(isAddressExpiredAt(null, nowMs)).toBe(false)
    expect(isAddressExpiredAt(undefined, nowMs)).toBe(false)
    expect(isAddressExpiredAt('2026-11-22 10:00:00', nowMs)).toBe(true)
    expect(isAddressExpiredAt('2026-11-22 09:59:59', nowMs)).toBe(true)
    expect(isAddressExpiredAt('2026-11-22 10:00:01', nowMs)).toBe(false)
    expect(isAddressExpiredAt('2020-01-01T00:00:00.000Z', nowMs)).toBe(true)
    expect(isAddressExpiredAt('2099-01-01T00:00:00.000Z', nowMs)).toBe(false)
  })

  it('renders neverExpires, active date, and Expired (Pending Deletion) badges', () => {
    const t = (key: string) => ({
      neverExpires: 'Never',
      expiredPendingDeletion: 'Expired (Pending Deletion)',
    }[key] ?? key)

    const mountCell = (expiresAt: string | null | undefined) => {
      const container = document.createElement('div')
      document.body.appendChild(container)
      const app = createApp({
        render: () => renderAddressExpiryCell(expiresAt, true, t),
      })
      app.mount(container)
      const text = container.textContent ?? ''
      app.unmount()
      container.remove()
      return text
    }

    expect(mountCell(null)).toBe('Never')
    expect(mountCell('2099-01-01 00:00:00')).toBe(
      utcToLocalDate('2099-01-01 00:00:00', true),
    )

    const expiredText = mountCell('2020-01-01 00:00:00')
    expect(expiredText).toContain('Expired (Pending Deletion)')
    expect(expiredText).toContain('2020-01-01 00:00:00 UTC')
  })

  it('updates status automatically when the expiry deadline passes without replacing the row', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-22T10:00:00Z'))
    const row = { expires_at: '2026-11-22 10:00:05' }
    const t = (key: string) => ({
      neverExpires: 'Never',
      expiredPendingDeletion: 'Expired (Pending Deletion)',
    }[key] ?? key)

    const container = document.createElement('div')
    document.body.appendChild(container)
    const app = createApp({
      setup() {
        const nowMs = useNowMs(1_000)
        return () => renderAddressExpiryCell(row.expires_at, true, t, nowMs.value)
      },
    })
    app.mount(container)
    expect(container.textContent).toBe('2026-11-22 10:00:05 UTC')

    vi.advanceTimersByTime(6_000)
    await nextTick()
    expect(container.textContent).toContain('Expired (Pending Deletion)')
    expect(container.textContent).toContain('2026-11-22 10:00:05 UTC')

    app.unmount()
    container.remove()
    vi.useRealTimers()
  })
})
