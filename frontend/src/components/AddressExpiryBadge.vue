<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { AlertCircle, Clock, Infinity as InfinityIcon } from '@lucide/vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import { parseAddressExpiryMs, utcToLocalDate } from '@/utils'

const EXPIRING_SOON_MS = 24 * 60 * 60 * 1000
const TICK_INTERVAL_MS = 10_000

const props = withDefaults(defineProps<{
  expiresAt?: string | null
  useUtcDate?: boolean
  nowMs?: number
  neverLabel: string
  expiredLabel: string
}>(), {
  expiresAt: null,
  useUtcDate: false,
  nowMs: undefined,
})

const internalNowMs = ref(Date.now())
let timer: ReturnType<typeof setInterval> | null = null

const stopTimer = () => {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

watch(
  () => [props.nowMs, props.expiresAt] as const,
  ([externalNow, expiresAt]) => {
    stopTimer()
    if (externalNow === undefined && expiresAt) {
      internalNowMs.value = Date.now()
      timer = setInterval(() => {
        internalNowMs.value = Date.now()
      }, TICK_INTERVAL_MS)
    }
  },
  { immediate: true },
)

onBeforeUnmount(stopTimer)

const effectiveNowMs = computed(() => props.nowMs ?? internalNowMs.value)
const expiryMs = computed(() => parseAddressExpiryMs(props.expiresAt))
const formattedDate = computed(() => utcToLocalDate(props.expiresAt, props.useUtcDate))

const status = computed<'never' | 'expired' | 'soon' | 'active'>(() => {
  if (!props.expiresAt) return 'never'
  if (expiryMs.value !== null && expiryMs.value <= effectiveNowMs.value) return 'expired'
  if (expiryMs.value !== null && expiryMs.value - effectiveNowMs.value <= EXPIRING_SOON_MS) return 'soon'
  return 'active'
})
</script>

<template>
  <UiBadge v-if="status === 'never'" variant="outline" class="tw:whitespace-nowrap">
    <InfinityIcon class="tw:h-3 tw:w-3 tw:shrink-0" aria-hidden="true" />
    <span>{{ neverLabel }}</span>
  </UiBadge>
  <div v-else-if="status === 'expired'" class="tw:inline-flex tw:flex-wrap tw:items-center tw:gap-1.5">
    <UiBadge variant="destructive" class="tw:whitespace-nowrap">
      <AlertCircle class="tw:h-3 tw:w-3 tw:shrink-0" aria-hidden="true" />
      <span>{{ expiredLabel }}</span>
    </UiBadge>
    <span class="tw:whitespace-nowrap tw:text-xs tw:text-muted-foreground tw:tabular-nums">{{ formattedDate }}</span>
  </div>
  <UiBadge
    v-else
    :variant="status === 'soon' ? 'warning' : 'default'"
    class="tw:whitespace-nowrap"
  >
    <Clock class="tw:h-3 tw:w-3 tw:shrink-0" aria-hidden="true" />
    <span>{{ formattedDate }}</span>
  </UiBadge>
</template>
