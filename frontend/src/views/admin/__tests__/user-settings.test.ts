// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import { createI18n } from 'vue-i18n'

const mockFetch = vi.fn()
const mockMessage = { error: vi.fn(), success: vi.fn() }

vi.mock('@/i18n/app', () => ({
  useScopedI18n: () => ({ t: (key: string) => key }),
}))

vi.mock('@/api', () => ({
  api: {
    fetch: (...args: unknown[]) => mockFetch(...args),
  },
}))

vi.mock('naive-ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('naive-ui')>()
  return {
    ...actual,
    useMessage: () => mockMessage,
  }
})

import UserSettings from '../UserSettings.vue'

let host: HTMLDivElement | null = null
let app: ReturnType<typeof createApp> | null = null

const flushPromises = () => new Promise<void>(resolve => setTimeout(resolve, 0))

const mountUserSettings = () => {
  host = document.createElement('div')
  document.body.appendChild(host)
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} } })
  app = createApp({ render: () => h(UserSettings) })
  app.use(i18n)
  app.mount(host)
  return host
}

beforeEach(() => {
  mockFetch.mockReset()
  mockMessage.error.mockReset()
  mockMessage.success.mockReset()
  ;(globalThis as Record<string, unknown>).useMessage = () => mockMessage
})

afterEach(() => {
  app?.unmount()
  host?.remove()
  app = null
  host = null
})

describe('UserSettings mailAllowList normalization', () => {
  it('treats explicit mailAllowList: null as an empty list and allows adding the first entry', async () => {
    mockFetch.mockResolvedValueOnce({
      enable: true,
      enableMailAllowList: true,
      mailAllowList: null,
      fallbackEmailSenders: null,
    })

    const root = mountUserSettings()
    await flushPromises()
    await nextTick()

    const addBtn = Array.from(root.querySelectorAll('button')).find(b =>
      b.textContent?.includes('mailAllowList'),
    ) as HTMLButtonElement
    expect(addBtn).toBeDefined()
    addBtn.click()
    await nextTick()

    const input = root.querySelector('input[type="text"]') as HTMLInputElement
    expect(input).not.toBeNull()
    input.value = 'custom.example.com'
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await nextTick()

    expect(root.querySelector('span[title="custom.example.com"]')).not.toBeNull()
    expect(root.querySelector('span[title="gmail.com"]')).toBeNull()
    expect(root.querySelectorAll('button[aria-label="Edit"]')).toHaveLength(1)
  })

  it('preserves default mailAllowList when field is omitted from API response', async () => {
    mockFetch.mockResolvedValueOnce({
      enable: true,
      enableMailAllowList: true,
    })

    const root = mountUserSettings()
    await flushPromises()
    await nextTick()

    expect(root.textContent).toContain('gmail.com')
    expect(root.textContent).toContain('outlook.com')
  })
})
