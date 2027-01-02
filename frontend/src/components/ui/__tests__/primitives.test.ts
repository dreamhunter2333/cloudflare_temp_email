// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import UiAlert from '../UiAlert.vue'
import UiButton from '../UiButton.vue'
import UiDialog from '../UiDialog.vue'
import UiEmpty from '../UiEmpty.vue'
import UiInput from '../UiInput.vue'
import UiSelect from '../UiSelect.vue'
import UiStringList from '../UiStringList.vue'
import UiSwitch from '../UiSwitch.vue'
import UiTabs from '../UiTabs.vue'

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
    expect(svg?.classList.contains('tw:h-5')).toBe(true)
    expect(root.textContent).toContain('No mail')
  })

  it('resets native button border/background and includes box-border on block anchor', () => {
    const root = mountComponent(() => h(UiButton, { variant: 'ghost' }, () => 'Ghost'))
    const button = root.querySelector('button')!
    expect(button.className).toContain('tw:border-0')
    expect(button.className).toContain('tw:bg-transparent')
    expect(button.className).toContain('tw:box-border')

    app?.unmount()
    container?.remove()

    const linkRoot = mountComponent(() =>
      h(UiButton, { as: 'a', href: '/next', block: true }, () => 'Full width link'),
    )
    const link = linkRoot.querySelector('a')!
    expect(link.className).toContain('tw:box-border')
    expect(link.className).toContain('tw:w-full')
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

  it('strips capture/once listeners on disabled anchor UiButton', () => {
    const onClickCapture = vi.fn()
    const onClickOnce = vi.fn()
    const root = mountComponent(() =>
      h(
        UiButton,
        { as: 'a', disabled: true, onClickCapture, onClickOnce },
        () => 'Disabled link',
      ),
    )
    const link = root.querySelector('a')!
    link.click()
    expect(onClickCapture).not.toHaveBeenCalled()
    expect(onClickOnce).not.toHaveBeenCalled()
  })

  it('reflects aria-label and title added after mounting a disabled link with initially empty attrs', async () => {
    const extraAttrs = ref<Record<string, unknown>>({})
    const root = mountComponent(() =>
      h(UiButton, { as: 'a', disabled: true, ...extraAttrs.value }, () => 'Disabled link'),
    )
    const link = root.querySelector('a')!
    expect(link.getAttribute('aria-label')).toBeNull()
    expect(link.getAttribute('title')).toBeNull()

    extraAttrs.value = { 'aria-label': 'Updated label', title: 'Helpful title' }
    await nextTick()
    expect(link.getAttribute('aria-label')).toBe('Updated label')
    expect(link.getAttribute('title')).toBe('Helpful title')
  })

  it('keeps link variant padding and height overrides over default size', () => {
    const root = mountComponent(() => h(UiButton, { variant: 'link' }, () => 'Read more'))
    const button = root.querySelector('button')!
    expect(button.className).toContain('tw:h-auto')
    expect(button.className).toContain('tw:p-0')
    expect(button.className).not.toContain('tw:h-9')
    expect(button.className).not.toContain('tw:px-3.5')
  })

  it('switches active tab via UiTabs and exposes ARIA tab semantics', async () => {
    const active = ref('signin')
    const root = mountComponent(() =>
      h(UiTabs, {
        modelValue: active.value,
        'onUpdate:modelValue': (v: string) => { active.value = v },
        items: [
          { value: 'signin', label: 'Sign In' },
          { value: 'register', label: 'Create' },
        ],
      }),
    )
    const tabs = root.querySelectorAll('[role="tab"]')
    expect(tabs).toHaveLength(2)
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(tabs[0].getAttribute('tabindex')).toBe('0')
    expect(tabs[1].getAttribute('aria-selected')).toBe('false')
    expect(tabs[1].getAttribute('tabindex')).toBe('-1')
    ;(tabs[0] as HTMLButtonElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await nextTick()
    expect(active.value).toBe('register')
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(tabs[1].getAttribute('tabindex')).toBe('0')
  })

  it('shows custom empty text only after loading finishes', async () => {
    const loading = ref(true)
    const root = mountComponent(() => h(UiSelect, { options: [], loading: loading.value, emptyText: 'No results' }))
    root.querySelector('button')!.click()
    await nextTick()
    expect(root.textContent).not.toContain('No results')
    loading.value = false
    await nextTick()
    expect(root.textContent).toContain('No results')
  })

  it('closes an empty select when focus leaves the window, not on a null focus target alone', async () => {
    const root = mountComponent(() => h(UiSelect, { options: [] }))
    const trigger = root.querySelector('button')!
    trigger.click()
    await nextTick()
    trigger.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
    await nextTick()
    expect(root.querySelector('[role="listbox"]')).not.toBeNull()
    window.dispatchEvent(new Event('blur'))
    await nextTick()
    expect(root.querySelector('[role="listbox"]')).toBeNull()
  })

  it('allows a custom empty action to close the menu without selecting a value', async () => {
    const update = vi.fn()
    const root = mountComponent(() => h(UiSelect, { options: [], 'onUpdate:modelValue': update }, {
      empty: ({ close }: { close: () => void }) => h('button', { onClick: () => close() }, 'Retry'),
    }))
    root.querySelector('button')!.click()
    await nextTick()
    const action = root.querySelector<HTMLButtonElement>('[role="listbox"] button')!
    root.querySelector('button')!.focus()
    action.focus()
    await nextTick()
    expect(document.activeElement).toBe(action)
    action.click()
    await nextTick()
    expect(root.querySelector('[role="listbox"]')).toBeNull()
    expect(document.activeElement).toBe(root.querySelector('button'))
    expect(update).not.toHaveBeenCalled()
  })

  it('returns focus to the select when an empty action starts loading', async () => {
    const loading = ref(false)
    const root = mountComponent(() => h(UiSelect, { options: [], loading: loading.value }, {
      empty: () => h('button', { onClick: () => { loading.value = true } }, 'Retry'),
    }))
    const trigger = root.querySelector('button')!
    trigger.click()
    await nextTick()
    const retry = root.querySelector<HTMLButtonElement>('[role="listbox"] button')!
    retry.focus()
    retry.click()
    await nextTick()
    expect(document.activeElement).toBe(trigger)
    expect(root.querySelector('[role="listbox"]')?.getAttribute('aria-busy')).toBe('true')
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(root.querySelector('[role="listbox"]')).toBeNull()
  })

  it('keeps the active option when hovering a disabled option', async () => {
    const update = vi.fn()
    const root = mountComponent(() => h(UiSelect, {
      options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b', disabled: true }],
      'onUpdate:modelValue': update,
    }))
    const trigger = root.querySelector('button')!
    trigger.click()
    await nextTick()
    root.querySelector('[role="option"]:disabled')!.dispatchEvent(new MouseEvent('mouseenter'))
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(update).toHaveBeenCalledWith('a')
  })

  it('toggles password visibility and emits updates on UiInput', async () => {
    const val = ref('')
    const root = mountComponent(() =>
      h(UiInput, {
        modelValue: val.value,
        'onUpdate:modelValue': (v: string) => { val.value = v },
        type: 'password',
        showPasswordToggle: true,
        name: 'password',
        'aria-describedby': 'pwd-hint',
        'data-testid': 'pwd-field',
      }),
    )
    const wrapper = root.querySelector('[data-testid="pwd-field"]')!
    expect(wrapper).not.toBeNull()
    const input = wrapper.querySelector('input')!
    expect(input.getAttribute('name')).toBe('password')
    expect(input.getAttribute('aria-describedby')).toBe('pwd-hint')
    expect(input.type).toBe('password')
    const toggle = root.querySelector('button')!
    expect(toggle.getAttribute('tabindex')).toBeNull()
    toggle.click()
    await nextTick()
    expect(input.type).toBe('text')
    input.value = 'secret'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    expect(val.value).toBe('secret')
  })

  it('dismisses closable UiAlert when close button is clicked', async () => {
    const root = mountComponent(() => h(UiAlert, { closable: true }, () => 'Notice'))
    expect(root.querySelector('[role="alert"]')).not.toBeNull()
    root.querySelector('button')!.click()
    await nextTick()
    expect(root.querySelector('[role="alert"]')).toBeNull()
  })

  it('moves focus into UiDialog, closes on Escape, and restores focus', async () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'Open'
    document.body.appendChild(trigger)
    trigger.focus()
    expect(document.activeElement).toBe(trigger)

    const open = ref(true)
    mountComponent(() =>
      h(UiDialog, {
        show: open.value,
        'onUpdate:show': (v: boolean) => { open.value = v },
        title: 'Help',
      }, () => 'Help content'),
    )
    await nextTick()
    const dialog = document.body.querySelector('[role="dialog"]')!
    expect(dialog).not.toBeNull()
    expect(dialog.contains(document.activeElement)).toBe(true)

    const underlyingEscape = vi.fn()
    window.addEventListener('keydown', underlyingEscape)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await nextTick()
    expect(open.value).toBe(false)
    expect(underlyingEscape).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(trigger)
    window.removeEventListener('keydown', underlyingEscape)
    trigger.remove()
  })

  it('toggles UiSwitch and exposes role=switch with aria-checked', async () => {
    const enabled = ref(false)
    const root = mountComponent(() =>
      h(UiSwitch, {
        modelValue: enabled.value,
        'onUpdate:modelValue': (v: boolean) => { enabled.value = v },
      }, () => 'Auto Refresh'),
    )
    const sw = root.querySelector('[role="switch"]') as HTMLButtonElement
    expect(sw).not.toBeNull()
    expect(sw.getAttribute('aria-checked')).toBe('false')
    expect(sw.textContent).toContain('Auto Refresh')
    sw.click()
    await nextTick()
    expect(enabled.value).toBe(true)
    expect(sw.getAttribute('aria-checked')).toBe('true')
  })

  it('supports clearable, size=sm, and prefix slot on UiInput', async () => {
    const val = ref('hello')
    const root = mountComponent(() =>
      h(UiInput, {
        modelValue: val.value,
        'onUpdate:modelValue': (v: string) => { val.value = v },
        size: 'sm',
        clearable: true,
      }, { prefix: () => h('span', { class: 'test-prefix' }, 'Q') }),
    )
    expect(root.querySelector('.test-prefix')).not.toBeNull()
    const input = root.querySelector('input') as HTMLInputElement
    const clearBtn = root.querySelector('button[aria-label="Clear"]') as HTMLButtonElement
    expect(clearBtn).not.toBeNull()
    clearBtn.focus()
    clearBtn.click()
    await nextTick()
    expect(val.value).toBe('')
    expect(root.querySelector('button[aria-label="Clear"]')).toBeNull()
    expect(document.activeElement).toBe(input)

    // IME composition should defer model updates until compositionend
    input.dispatchEvent(new Event('compositionstart'))
    input.value = 'zhong'
    input.dispatchEvent(new Event('input'))
    await nextTick()
    expect(val.value).toBe('')
    input.value = '中'
    input.dispatchEvent(new Event('compositionend'))
    await nextTick()
    expect(val.value).toBe('中')
  })

  it('stacks UiDialog above existing body overlays below toast layer and applies custom width class', async () => {
    const drawerOverlay = document.createElement('div')
    drawerOverlay.style.zIndex = '2001'
    document.body.appendChild(drawerOverlay)
    const toastOverlay = document.createElement('div')
    toastOverlay.style.zIndex = '5000'
    document.body.appendChild(toastOverlay)

    const open = ref(true)
    mountComponent(() =>
      h(UiDialog, {
        show: open.value,
        'onUpdate:show': (v: boolean) => { open.value = v },
        title: 'Attachments',
        class: 'tw:max-w-[480px]',
      }, () => 'Attachment list'),
    )
    await nextTick()
    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement
    expect(dialog).not.toBeNull()
    expect(Number(dialog.style.zIndex)).toBe(2002)
    const panel = dialog.firstElementChild as HTMLElement
    expect(panel.className).toContain('tw:max-w-[480px]')
    expect(panel.className).not.toContain('tw:max-w-[460px]')
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.documentElement.style.overflow).toBe('hidden')

    open.value = false
    await nextTick()
    expect(document.body.style.overflow).toBe('')
    expect(document.documentElement.style.overflow).toBe('')

    drawerOverlay.remove()
    toastOverlay.remove()
  })

  it('focuses inline edit input and commits edits on blur in UiStringList', async () => {
    const items = ref(['alice@example.com', 'bob@example.com'])
    const root = mountComponent(() =>
      h(UiStringList, {
        modelValue: items.value,
        'onUpdate:modelValue': (v: string[]) => { items.value = v },
      }),
    )

    const editButtons = root.querySelectorAll('button[aria-label="Edit"]')
    expect(editButtons).toHaveLength(2)
    ;(editButtons[0] as HTMLButtonElement).click()
    await nextTick()

    const editInput = root.querySelector('input[type="text"]') as HTMLInputElement
    expect(editInput).not.toBeNull()
    expect(document.activeElement).toBe(editInput)

    editInput.value = 'updated@example.com'
    editInput.dispatchEvent(new Event('input'))
    editInput.dispatchEvent(new Event('blur'))
    await nextTick()

    expect(items.value).toEqual(['updated@example.com', 'bob@example.com'])
  })

  it('ignores Enter during IME composition for Add and Edit in UiStringList, and submits on normal Enter', async () => {
    const items = ref(['alice@example.com'])
    const root = mountComponent(() =>
      h(UiStringList, {
        modelValue: items.value,
        'onUpdate:modelValue': (v: string[]) => { items.value = v },
      }),
    )

    // Add flow: IME Enter must not submit prefix; normal Enter submits
    const addBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.includes('Add')) as HTMLButtonElement
    addBtn.click()
    await nextTick()
    const addInput = root.querySelector('input[type="text"]') as HTMLInputElement
    addInput.value = 'zhong'
    addInput.dispatchEvent(new Event('input'))
    addInput.dispatchEvent(new Event('compositionstart'))
    addInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }))
    await nextTick()
    expect(items.value).toEqual(['alice@example.com'])
    expect(root.querySelector('input[type="text"]')).toBe(addInput)

    addInput.value = '中文.com'
    addInput.dispatchEvent(new Event('input'))
    addInput.dispatchEvent(new Event('compositionend'))
    addInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: false, bubbles: true, cancelable: true }))
    await nextTick()
    expect(items.value).toEqual(['alice@example.com', '中文.com'])

    // Edit flow: IME Enter must not submit prefix or close edit input; normal Enter commits
    const editBtn = root.querySelector('button[aria-label="Edit"]') as HTMLButtonElement
    editBtn.click()
    await nextTick()
    const editInput = root.querySelector('input[type="text"]') as HTMLInputElement
    editInput.value = 'xin'
    editInput.dispatchEvent(new Event('input'))
    editInput.dispatchEvent(new Event('compositionstart'))
    editInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }))
    await nextTick()
    expect(items.value).toEqual(['alice@example.com', '中文.com'])
    expect(root.querySelector('input[type="text"]')).toBe(editInput)

    editInput.value = '新地址.com'
    editInput.dispatchEvent(new Event('input'))
    editInput.dispatchEvent(new Event('compositionend'))
    editInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: false, bubbles: true, cancelable: true }))
    await nextTick()
    expect(items.value).toEqual(['新地址.com', '中文.com'])
    expect(root.querySelector('input[type="text"]')).toBeNull()
  })

  it('handles null modelValue in UiStringList without throwing when adding the first item', async () => {
    const items = ref<string[] | null>(null)
    const root = mountComponent(() =>
      h(UiStringList, {
        modelValue: items.value as unknown as string[],
        'onUpdate:modelValue': (v: string[]) => { items.value = v },
      }),
    )
    const addBtn = Array.from(root.querySelectorAll('button')).find(b => b.textContent?.includes('Add')) as HTMLButtonElement
    addBtn.click()
    await nextTick()
    const addInput = root.querySelector('input[type="text"]') as HTMLInputElement
    addInput.value = 'first.example.com'
    addInput.dispatchEvent(new Event('input'))
    addInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await nextTick()
    expect(items.value).toEqual(['first.example.com'])
  })
})
