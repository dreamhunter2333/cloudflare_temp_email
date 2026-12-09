// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp, h } from 'vue'
import ShadowHtmlComponent from '../ShadowHtmlComponent.vue'
import { blockRemoteContent } from '../../utils/remote-content-policy'

const TWO_COLUMN_EMAIL = '<table><tr><td>first</td><td>second</td></tr></table>'

describe('ShadowHtmlComponent mail direction', () => {
  let container: HTMLElement
  let app: ReturnType<typeof createApp> | null = null

  const mountMail = (html: string, allowRemoteImages = false) => {
    const { html: htmlContent } = blockRemoteContent(html, { allowRemoteImages, preserveDirection: true })
    container = document.createElement('div')
    document.body.appendChild(container)
    app = createApp({ render: () => h(ShadowHtmlComponent, { htmlContent }) })
    app.mount(container)
    return container.querySelector<HTMLElement>('.mail-document')!
  }

  beforeEach(() => {
    // The interface is Arabic: the page is RTL. The mail must not follow it.
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
  })

  afterEach(() => {
    app?.unmount()
    app = null
    container?.remove()
    document.documentElement.lang = ''
    document.documentElement.dir = ''
  })

  it('keeps an undeclared LTR mail LTR when the interface is RTL', () => {
    const wrapper = mountMail(TWO_COLUMN_EMAIL)
    expect(wrapper.getAttribute('dir')).toBe('ltr')
  })

  it.each([false, true])('keeps the declared body direction (allow remote images: %s)', allowRemoteImages => {
    const wrapper = mountMail('<html dir="ltr"><body dir="rtl"><p>مرحبا</p></body></html>', allowRemoteImages)
    expect(wrapper.shadowRoot?.querySelector('[dir]')?.getAttribute('dir')).toBe('rtl')
  })

  it('keeps the direction an email declares on its html element', () => {
    const wrapper = mountMail('<html dir="rtl"><body><p>مرحبا</p></body></html>')
    expect(wrapper.shadowRoot?.querySelector('[dir]')?.getAttribute('dir')).toBe('rtl')
  })

  it('falls back to LTR for an unknown direction value', () => {
    const wrapper = mountMail('<body dir="sideways"><p>text</p></body>')
    expect(wrapper.getAttribute('dir')).toBe('ltr')
    expect(wrapper.shadowRoot?.querySelector('[dir]')).toBeNull()
  })
})
