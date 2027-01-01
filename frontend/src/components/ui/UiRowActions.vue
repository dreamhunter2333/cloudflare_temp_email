<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, type Component } from 'vue'
import { MoreHorizontal } from '@lucide/vue'
import { useIsMobile } from '@/utils/composables'

export interface UiRowActionItem {
  key: string
  label: string
  icon: Component
  variant?: 'default' | 'primary' | 'warning' | 'destructive'
  disabled?: boolean
  onClick: () => void
}

defineProps<{
  actions: UiRowActionItem[]
  menuOnly?: boolean
  menuLabel?: string
}>()

const variantClass = (variant?: UiRowActionItem['variant']) => {
  if (variant === 'destructive') {
    return 'tw:text-destructive tw:hover:border-destructive/30 tw:hover:bg-destructive/10'
  }
  if (variant === 'warning') {
    return 'tw:text-amber-600 tw:dark:text-amber-400 tw:hover:border-amber-500/30 tw:hover:bg-amber-500/10'
  }
  if (variant === 'primary') {
    return 'tw:text-brand tw:hover:border-brand/30 tw:hover:bg-brand-soft/60'
  }
  return 'tw:text-foreground/80 tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground'
}

const menuVariantClass = (variant?: UiRowActionItem['variant']) => {
  if (variant === 'destructive') return 'tw:text-destructive tw:hover:bg-destructive/10'
  if (variant === 'warning') return 'tw:text-amber-600 tw:dark:text-amber-400 tw:hover:bg-amber-500/10'
  if (variant === 'primary') return 'tw:text-brand tw:hover:bg-brand-soft/60'
  return 'tw:text-foreground tw:hover:bg-accent'
}

const isMobile = useIsMobile()

const menuOpen = ref(false)
const triggerRef = ref<HTMLButtonElement | null>(null)
const menuRef = ref<HTMLDivElement | null>(null)
const menuPos = ref<{ top?: number; bottom?: number; left?: number; right?: number }>({ top: 0, right: 0 })

const closeMenu = () => {
  menuOpen.value = false
  window.removeEventListener('keydown', onMenuKeydown)
  window.removeEventListener('focusin', onFocusIn)
  window.removeEventListener('blur', closeMenu)
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('resize', closeMenu)
}

const onFocusIn = (event: FocusEvent) => {
  if (event.target instanceof Node && !menuRef.value?.contains(event.target)) closeMenu()
}

const onScroll = (event: Event) => {
  if (event.target instanceof Node && event.target.contains(triggerRef.value)) closeMenu()
}

const onMenuKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    closeMenu()
    triggerRef.value?.focus({ preventScroll: true })
    return
  }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  const menu = menuRef.value
  if (!menu || (e.target !== triggerRef.value && !menu.contains(document.activeElement))) return
  const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('button:enabled'))
  if (!items.length) return
  e.preventDefault()
  if (e.key === 'ArrowUp') items.reverse()
  const current = items.findIndex(item => item === document.activeElement)
  items[(current + 1) % items.length].focus()
}

const toggleMenu = async (event: MouseEvent) => {
  if (menuOpen.value) {
    closeMenu()
    return
  }
  const el = triggerRef.value
  if (el) {
    const rect = el.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const isRtl = document.documentElement.dir === 'rtl' || getComputedStyle(el).direction === 'rtl'
    const horizontal = isRtl
      ? { left: Math.max(8, rect.left) }
      : { right: Math.max(8, window.innerWidth - rect.right) }
    menuPos.value = spaceBelow < 180 && rect.top > spaceBelow
      ? { bottom: Math.max(8, window.innerHeight - rect.top + 6), ...horizontal }
      : { top: rect.bottom + 6, ...horizontal }
  }
  menuOpen.value = true
  await nextTick()
  const menuEl = menuRef.value
  if (menuEl) {
    const menuRect = menuEl.getBoundingClientRect()
    if (menuRect.left < 8 || menuRect.right > window.innerWidth - 8) {
      const clampedLeft = Math.max(8, Math.min(menuRect.left, window.innerWidth - menuRect.width - 8))
      menuPos.value = { top: menuPos.value.top, bottom: menuPos.value.bottom, left: clampedLeft }
    }
    if (event.detail === 0) menuEl.querySelector<HTMLButtonElement>('button:enabled')?.focus()
  }
  window.addEventListener('keydown', onMenuKeydown)
  window.addEventListener('focusin', onFocusIn)
  window.addEventListener('blur', closeMenu)
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('resize', closeMenu)
}

const handleSelect = (action: UiRowActionItem) => {
  if (action.disabled) return
  closeMenu()
  triggerRef.value?.focus({ preventScroll: true })
  action.onClick()
}

onBeforeUnmount(() => {
  closeMenu()
})
</script>

<template>
  <div v-if="isMobile || menuOnly" class="tw:inline-flex tw:items-center tw:justify-center">
    <button
      ref="triggerRef"
      type="button"
      :aria-label="menuLabel || 'Actions'"
      :title="menuLabel"
      :aria-expanded="menuOpen"
      aria-haspopup="menu"
      class="tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground"
      @click.stop="toggleMenu"
    >
      <MoreHorizontal class="tw:h-4 tw:w-4" />
    </button>

    <Teleport to="body">
      <div v-if="menuOpen" class="tw:fixed tw:inset-0 tw:z-50" @click="closeMenu">
        <div
          ref="menuRef"
          role="menu"
          class="tw:fixed tw:max-h-[calc(100dvh-16px)] tw:min-w-[160px] tw:max-w-[240px] tw:overflow-y-auto tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-1 tw:shadow-lg"
          :style="{
            maxHeight: menuOnly ? `calc(100dvh - ${(menuPos.bottom ?? menuPos.top ?? 0) + 8}px)` : undefined,
            top: menuPos.top !== undefined ? `${menuPos.top}px` : undefined,
            bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : undefined,
            left: menuPos.left !== undefined ? `${menuPos.left}px` : undefined,
            right: menuPos.right !== undefined ? `${menuPos.right}px` : undefined,
          }"
          @click.stop
        >
          <button
            v-for="action in actions"
            :key="action.key"
            type="button"
            role="menuitem"
            :disabled="action.disabled"
            class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:transition-colors tw:disabled:pointer-events-none tw:disabled:opacity-40"
            :class="menuVariantClass(action.variant)"
            @click="handleSelect(action)"
          >
            <component :is="action.icon" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span class="tw:truncate">{{ action.label }}</span>
          </button>
        </div>
      </div>
    </Teleport>
  </div>

  <!-- Desktop: Compact Icon + Text buttons -->
  <div v-else class="tw:inline-flex tw:items-center tw:gap-1">
    <button
      v-for="action in actions"
      :key="action.key"
      type="button"
      :disabled="action.disabled"
      class="tw:inline-flex tw:h-7 tw:cursor-pointer tw:items-center tw:gap-1 tw:whitespace-nowrap tw:rounded-md tw:border tw:border-transparent tw:bg-transparent tw:px-2 tw:text-xs tw:font-medium tw:transition-colors tw:disabled:pointer-events-none tw:disabled:opacity-40"
      :class="variantClass(action.variant)"
      @click="action.onClick"
    >
      <component :is="action.icon" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
      <span>{{ action.label }}</span>
    </button>
  </div>
</template>
