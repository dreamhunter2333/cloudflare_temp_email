<script setup lang="ts">
import { computed, ref } from 'vue'
import { Megaphone, X } from '@lucide/vue'
import { useGlobalState } from '../store'
import { sanitizeHtml } from '../utils/sanitize-html'
import UiButton from './ui/UiButton.vue'
import UiCard from './ui/UiCard.vue'
import { useUiLabel } from './ui/useUiLabel'

const { announcement, showAnnouncement } = useGlobalState()
const uiLabel = useUiLabel()
const content = computed(() => sanitizeHtml(announcement.value).trim())
const lineHeight = ref('')

const trimEdge = (root: Element, edge: 'firstChild' | 'lastChild') => {
  let current = root
  while (current.childElementCount && !current.matches('pre')) {
    const child = current[edge]
    if (child instanceof Text && !child.data.trim()) {
      child.remove()
      continue
    }
    if (!(child instanceof Element) || getComputedStyle(child).display === 'inline') break
    child.classList.add(edge === 'firstChild' ? 'tw:mt-0' : 'tw:mb-0')
    current = child
  }
  return current
}

const vAlignControls = (el: HTMLElement) => {
  const firstBlock = trimEdge(el, 'firstChild')
  trimEdge(el, 'lastChild')
  lineHeight.value = getComputedStyle(firstBlock).lineHeight
}
</script>

<template>
  <UiCard
    v-if="showAnnouncement && content"
    :padded="false"
    data-testid="site-announcement"
    role="status"
    class="tw:w-[365px] tw:max-w-[calc(100%-24px)] tw:p-4 tw:shadow-lg
      tw:max-[768px]:fixed tw:max-[768px]:z-[1999] tw:max-[768px]:inset-x-0 tw:max-[768px]:mx-auto tw:max-[768px]:bottom-[calc(12px+env(safe-area-inset-bottom))]
      tw:min-[768px]:max-[1200px]:ml-auto tw:min-[768px]:max-[1200px]:mr-3 tw:min-[768px]:max-[1200px]:mt-3
      tw:min-[1200px]:fixed tw:min-[1200px]:z-[1999] tw:min-[1200px]:right-3 tw:min-[1200px]:top-[calc(var(--app-header-height)+12px)]"
  >
    <div class="tw:flex tw:items-start tw:gap-3">
      <div class="tw:flex tw:items-center tw:shrink-0" :style="{ height: lineHeight }">
        <Megaphone class="tw:box-border tw:size-7 tw:rounded-lg tw:bg-muted tw:p-1.5 tw:text-muted-foreground" />
      </div>
      <div
        v-align-controls
        tabindex="0"
        class="tw:min-w-0 tw:flex-1 tw:text-sm tw:leading-relaxed tw:whitespace-pre-wrap tw:wrap-anywhere tw:[&_a]:text-brand
          tw:overflow-auto tw:max-[1200px]:max-h-[min(24dvh,6lh)]
          tw:min-[1200px]:max-h-[calc(100dvh-var(--app-header-height)-4rem)]"
        v-html="content"
      />
      <div class="tw:flex tw:items-center tw:shrink-0" :style="{ height: lineHeight }">
        <UiButton variant="ghost" size="icon-sm" :aria-label="uiLabel('close', 'Close')" @click="showAnnouncement = false">
          <X class="tw:size-4" />
        </UiButton>
      </div>
    </div>
  </UiCard>
</template>
