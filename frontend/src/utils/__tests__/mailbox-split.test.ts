// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { NSplit } from 'naive-ui'
import { useMailboxSplit } from '../mailbox-split'

// Geometry for a 800px container with an 8px divider and a 25% list pane.
// LTR: list on the left (starts at 0), divider at x = 198.
// RTL: list on the right, so the divider sits at x = 800 - 198 - 8 = 594.
const CONTAINER_WIDTH = 800
const TRIGGER_SIZE = 8
const LIST_PX = 0.25 * (CONTAINER_WIDTH - TRIGGER_SIZE)

// Left edge of the divider as the mocked layout reports it. The divider moves with the
// list after a drag, so tests update it (moveDividerTo) before the next press.
let dividerLeft = 0
const moveDividerTo = (left: number) => { dividerLeft = left }
// In RTL the non-list pane is on the left, so the divider sits at (1 - list fraction) of the usable width.
const rtlDividerLeft = (listFraction: number) => (1 - listFraction) * (CONTAINER_WIDTH - TRIGGER_SIZE)

const withDividerAt = (left: number) => {
  moveDividerTo(left)
  const original = Element.prototype.getBoundingClientRect
  Element.prototype.getBoundingClientRect = function getRect() {
    if (this.classList.contains('n-split__resize-trigger-wrapper')) {
      const left = dividerLeft
      return { left, right: left + TRIGGER_SIZE, width: TRIGGER_SIZE, top: 0, bottom: 100, height: 100, x: left, y: 0, toJSON() {} } as DOMRect
    }
    if (this.classList.contains('n-split')) {
      return { left: 0, right: CONTAINER_WIDTH, width: CONTAINER_WIDTH, top: 0, bottom: 100, height: 100, x: 0, y: 0, toJSON() {} } as DOMRect
    }
    return original.call(this)
  }
  return () => { Element.prototype.getBoundingClientRect = original }
}

const mountSplit = (locale: 'en' | 'ar') => {
  const listSize = ref(0.25)
  const Harness = defineComponent({
    setup() {
      const { splitSize, splitMin, splitMax, onSplitUpdate } = useMailboxSplit(listSize)
      return () => h(NSplit, {
        class: 'left',
        direction: 'horizontal',
        resizeTriggerSize: TRIGGER_SIZE,
        min: splitMin.value,
        max: splitMax.value,
        size: splitSize.value,
        'onUpdate:size': onSplitUpdate,
      }, { 1: () => h('div'), 2: () => h('div') })
    },
  })
  const container = document.createElement('div')
  document.body.appendChild(container)
  const app = createApp(Harness)
  app.use(createI18n({ legacy: false, locale, messages: {} }))
  app.mount(container)
  const listPane = container.querySelector('.n-split-pane-1') as HTMLElement
  const divider = container.querySelector('.n-split__resize-trigger-wrapper') as HTMLElement
  const press = (clientX: number) => divider.dispatchEvent(new MouseEvent('mousedown', { clientX, bubbles: true }))
  // Pointer events bubble from the element under the pointer, so dispatch them on body.
  const move = (clientX: number) => document.body.dispatchEvent(new MouseEvent('mousemove', { clientX, bubbles: true }))
  const release = () => document.body.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
  const unmount = () => { app.unmount(); container.remove() }
  return { listSize, listPane, press, move, release, unmount }
}

describe('mailbox split divider', () => {
  let restoreRect: (() => void) | undefined
  afterEach(() => {
    restoreRect?.()
    restoreRect = undefined
    document.body.innerHTML = ''
  })

  it('LTR: pressing without moving keeps the saved list width, then dragging resizes it', () => {
    restoreRect = withDividerAt(LIST_PX)
    const split = mountSplit('en')
    split.press(LIST_PX + 4)
    split.release()
    expect(split.listSize.value).toBeCloseTo(0.25, 6)

    split.press(LIST_PX + 4)
    split.move(400)
    split.release()
    // The divider follows the pointer: list = pointer x minus the 4px grab offset, over usable width.
    expect(split.listSize.value).toBeCloseTo((400 - 4) / (CONTAINER_WIDTH - TRIGGER_SIZE), 6)
    split.unmount()
  })

  it('RTL: pressing without moving keeps the saved list width (no jump to 75%)', () => {
    restoreRect = withDividerAt(rtlDividerLeft(0.25))
    const split = mountSplit('ar')
    expect(split.listPane.style.flex).toContain('25%') // list pane renders at 25% on the right
    split.press(dividerLeft + 4)
    split.release()
    expect(split.listSize.value).toBeCloseTo(0.25, 6)
    expect(split.listPane.style.flex).toContain('25%')
    split.unmount()
  })

  it('RTL: dragging the divider right shrinks the list pane, dragging left grows it', () => {
    restoreRect = withDividerAt(rtlDividerLeft(0.25))
    const split = mountSplit('ar')
    split.press(dividerLeft + 4)
    split.move(400) // left of the divider: the list (on the right) grows
    split.release()
    const growWidth = split.listSize.value
    expect(growWidth).toBeGreaterThan(0.25)
    expect(growWidth).toBeCloseTo(1 - (400 - 4) / (CONTAINER_WIDTH - TRIGGER_SIZE), 6)

    // The divider has moved with the list, so the mock must follow before the next press.
    moveDividerTo(rtlDividerLeft(growWidth))
    split.press(dividerLeft + 4)
    split.release()
    expect(split.listSize.value).toBeCloseTo(growWidth, 6) // pressing without moving keeps the width

    split.press(dividerLeft + 4)
    split.move(700) // right of the divider: the list shrinks
    split.release()
    expect(split.listSize.value).toBeCloseTo(1 - (700 - 4) / (CONTAINER_WIDTH - TRIGGER_SIZE), 6)
    expect(split.listSize.value).toBeLessThan(growWidth)
    split.unmount()
  })
})
