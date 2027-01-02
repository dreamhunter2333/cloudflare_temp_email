<script lang="ts">
let activeScrollLocks = 0
let savedBodyOverflow = ''
let savedHtmlOverflow = ''
const openDialogStack: symbol[] = []

const lockPageScroll = () => {
  if (typeof document === 'undefined') return
  if (activeScrollLocks === 0) {
    savedBodyOverflow = document.body.style.overflow
    savedHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
  }
  activeScrollLocks += 1
}

const unlockPageScroll = () => {
  if (typeof document === 'undefined' || activeScrollLocks <= 0) return
  activeScrollLocks -= 1
  if (activeScrollLocks === 0) {
    document.body.style.overflow = savedBodyOverflow
    document.documentElement.style.overflow = savedHtmlOverflow
  }
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch, type PropType } from 'vue'
import { X } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { useUiLabel } from './useUiLabel'

const props = defineProps({
  show: { type: Boolean, default: false },
  maskClosable: { type: Boolean, default: true },
  title: { type: String, default: '' },
  closeLabel: { type: String, default: '' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
}>()

const uiLabel = useUiLabel()
const titleId = useId()
const dialogToken = Symbol('UiDialog')
const panelRef = ref<HTMLElement | null>(null)
const BASE_Z_INDEX = 2000
const MAX_OVERLAY_Z_INDEX = 4999
const dialogZIndex = ref(BASE_Z_INDEX)
let previousActiveElement: HTMLElement | null = null
let scrollLocked = false

const computeNextZIndex = (): number => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return BASE_Z_INDEX
  let maxZ = BASE_Z_INDEX
  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) continue
    const style = window.getComputedStyle(child)
    if (style.display === 'none') continue
    const z = Number.parseInt(style.zIndex, 10)
    if (Number.isFinite(z) && z >= BASE_Z_INDEX && z < MAX_OVERLAY_Z_INDEX && z > maxZ) {
      maxZ = z
    }
  }
  return Math.min(maxZ + 1, MAX_OVERLAY_Z_INDEX)
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(', ')

const getFocusableElements = (): HTMLElement[] => {
  if (!panelRef.value) return []
  return Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter((el) => (
      !el.hasAttribute('aria-hidden')
      && !el.hasAttribute('hidden')
      && el.getAttribute('tabindex') !== '-1'
      && !el.matches(':disabled')
      && el.getClientRects().length > 0
    ))
}

const close = () => emit('update:show', false)

const onKeydown = (event: KeyboardEvent) => {
  if (!props.show) return
  if (openDialogStack[openDialogStack.length - 1] !== dialogToken) return
  if (event.key === 'Escape' && !event.isComposing) {
    event.preventDefault()
    event.stopImmediatePropagation()
    close()
    return
  }
  if (event.key === 'Tab') {
    const focusable = getFocusableElements()
    if (focusable.length === 0) {
      event.preventDefault()
      panelRef.value?.focus()
      return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement as HTMLElement | null
    if (event.shiftKey) {
      if (!active || active === first || !panelRef.value?.contains(active)) {
        event.preventDefault()
        last.focus()
      }
    } else if (!active || active === last || !panelRef.value?.contains(active)) {
      event.preventDefault()
      first.focus()
    }
  }
}

const restoreFocus = () => {
  const prev = previousActiveElement
  previousActiveElement = null
  if (prev && prev.isConnected) {
    prev.focus()
  }
}

watch(
  () => props.show,
  async (open, wasOpen) => {
    if (typeof window === 'undefined') return
    if (open) {
      dialogZIndex.value = computeNextZIndex()
      if (!openDialogStack.includes(dialogToken)) {
        openDialogStack.push(dialogToken)
      }
      if (!scrollLocked) {
        lockPageScroll()
        scrollLocked = true
      }
      previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null
      window.addEventListener('keydown', onKeydown, true)
      await nextTick()
      const focusable = getFocusableElements()
      if (focusable.length > 0) {
        focusable[0].focus()
      } else {
        panelRef.value?.focus()
      }
    } else {
      window.removeEventListener('keydown', onKeydown, true)
      const idx = openDialogStack.indexOf(dialogToken)
      if (idx !== -1) openDialogStack.splice(idx, 1)
      if (scrollLocked) {
        unlockPageScroll()
        scrollLocked = false
      }
      if (wasOpen) {
        restoreFocus()
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown, true)
    const idx = openDialogStack.indexOf(dialogToken)
    if (idx !== -1) openDialogStack.splice(idx, 1)
    if (scrollLocked) {
      unlockPageScroll()
      scrollLocked = false
    }
    restoreFocus()
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="title ? titleId : undefined"
      :style="{ zIndex: dialogZIndex }"
      class="tw:fixed tw:inset-0 tw:flex tw:items-center tw:justify-center tw:overscroll-contain tw:bg-black/45 tw:backdrop-blur-[2px] tw:p-3"
      @click.self="maskClosable && close()"
    >
      <div
        ref="panelRef"
        tabindex="-1"
        :class="cn(
          'tw:box-border tw:flex tw:max-h-[calc(100dvh-24px)] tw:w-full tw:max-w-[460px] tw:flex-col tw:rounded-xl tw:border tw:border-border tw:bg-card tw:text-card-foreground tw:shadow-lg tw:focus:outline-none',
          $props.class,
        )"
      >
        <div class="tw:flex tw:shrink-0 tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:px-5 tw:py-3.5">
          <h3 :id="titleId" class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground tw:wrap-anywhere">{{ title }}</h3>
          <button
            type="button"
            :aria-label="closeLabel || uiLabel('close', 'Close')"
            @click="close"
            class="tw:inline-flex tw:h-7 tw:w-7 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:cursor-pointer"
          >
            <X class="tw:h-4 tw:w-4" />
          </button>
        </div>
        <div class="tw:min-h-0 tw:flex-1 tw:overflow-y-auto tw:overscroll-contain tw:p-5">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
