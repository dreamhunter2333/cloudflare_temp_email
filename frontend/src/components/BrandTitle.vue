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
  <span class="tw:inline-flex tw:items-center tw:gap-2.5 tw:min-w-0">
    <span class="tw:flex tw:h-8 tw:w-8 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-border tw:bg-background tw:overflow-hidden">
      <img src="/logo.png" alt="Logo" class="tw:h-6 tw:w-6 tw:object-contain" />
    </span>
    <h3 class="tw:m-0 tw:text-sm tw:font-semibold tw:tracking-tight tw:text-foreground tw:truncate tw:max-w-[180px] tw:sm:max-w-[240px]">
      {{ openSettings.title || t('title') }}
    </h3>
    <UiBadge v-if="showAdminBadge" variant="brand" class="tw:min-w-0 tw:max-w-[104px] tw:truncate">
      {{ t('admin') }}
    </UiBadge>
  </span>
</template>
