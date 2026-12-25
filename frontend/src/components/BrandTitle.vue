<script setup lang="ts">
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '@/store'
import UiBadge from './ui/UiBadge.vue'

defineProps({
  showAdminBadge: { type: Boolean, default: false },
})

const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.Header')
</script>

<template>
  <span class="inline-flex items-center gap-2.5 min-w-0">
    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background overflow-hidden">
      <img src="/logo.png" alt="Logo" class="h-6 w-6 object-contain" />
    </span>
    <span class="text-sm font-semibold tracking-tight text-foreground truncate max-w-[180px] sm:max-w-[240px]">
      {{ openSettings.title || t('title') }}
    </span>
    <UiBadge v-if="showAdminBadge" variant="brand" class="shrink-0">
      {{ t('admin') }}
    </UiBadge>
  </span>
</template>
