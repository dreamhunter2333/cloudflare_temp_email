// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import UiButton from '../UiButton.vue'
import UiEmpty from '../UiEmpty.vue'

describe('UI primitives', () => {
  let container: HTMLElement | null = null
  let app: ReturnType<typeof createApp> | null = null

  const mountComponent = (renderFn: () => ReturnType<typeof h>) => {
    container = document.createElement('div')
    document.body.appendChild(container)
    app = createApp({ render: renderFn })
    app.mount(container)
    return container
  }

  afterEach(() => {
    app?.unmount()
    app = null
    container?.remove()
    container = null
  })

  it('renders UiEmpty with default Inbox icon when icon prop is omitted', () => {
    const root = mountComponent(() => h(UiEmpty, { title: 'No mail', description: 'Inbox is empty' }))
    const svg = root.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.classList.contains('h-5')).toBe(true)
    expect(root.textContent).toContain('No mail')
  })

  it('resets native button border and background on ghost UiButton', () => {
    const root = mountComponent(() => h(UiButton, { variant: 'ghost' }, () => 'Ghost'))
    const button = root.querySelector('button')!
    expect(button.className).toContain('border-0')
    expect(button.className).toContain('bg-transparent')
  })

  it('blocks activation and exposes aria-disabled on disabled anchor UiButton', () => {
    const onClick = vi.fn()
    const root = mountComponent(() =>
      h(UiButton, { as: 'a', href: '/next', disabled: true, onClick }, () => 'Next'),
    )
    const link = root.querySelector('a')!
    expect(link.getAttribute('href')).toBeNull()
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.getAttribute('tabindex')).toBe('-1')

    link.click()
    const keyEvent = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    link.dispatchEvent(keyEvent)
    expect(onClick).not.toHaveBeenCalled()
    expect(keyEvent.defaultPrevented).toBe(true)
  })

  it('preserves href and click handler on enabled anchor UiButton', () => {
    const onClick = vi.fn((e: MouseEvent) => e.preventDefault())
    const root = mountComponent(() =>
      h(UiButton, { as: 'a', href: '/next', onClick }, () => 'Next'),
    )
    const link = root.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/next')
    expect(link.getAttribute('aria-disabled')).toBeNull()

    link.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('strips capture/once listeners and reflects dynamic attrs while disabled', async () => {
    const onClickCapture = vi.fn()
    const onClickOnce = vi.fn()
    const extraAttrs = ref<Record<string, unknown>>({})
    const root = mountComponent(() =>
      h(
        UiButton,
        { as: 'a', disabled: true, onClickCapture, onClickOnce, ...extraAttrs.value },
        () => 'Disabled link',
      ),
    )
    const link = root.querySelector('a')!
    link.click()
    expect(onClickCapture).not.toHaveBeenCalled()
    expect(onClickOnce).not.toHaveBeenCalled()

    extraAttrs.value = { 'aria-label': 'Updated label', title: 'Helpful title' }
    await nextTick()
    expect(link.getAttribute('aria-label')).toBe('Updated label')
    expect(link.getAttribute('title')).toBe('Helpful title')
  })

  it('keeps link variant padding and height overrides over default size', () => {
    const root = mountComponent(() => h(UiButton, { variant: 'link' }, () => 'Read more'))
    const button = root.querySelector('button')!
    expect(button.className).toContain('h-auto')
    expect(button.className).toContain('p-0')
    expect(button.className).not.toContain('h-9')
    expect(button.className).not.toContain('px-3.5')
  })
})
