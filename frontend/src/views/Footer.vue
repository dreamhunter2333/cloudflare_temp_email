<script setup lang="ts">
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import DOMPurify from 'dompurify'

const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.Footer')
</script>

<template>
  <footer class="tw:box-border tw:mt-auto tw:border-t tw:border-border/70 tw:py-4 tw:px-4 tw:text-center tw:text-xs tw:text-muted-foreground">
    <div class="tw:mx-auto tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-x-3 tw:gap-y-1">
      <span>{{ t('copyright') }} © 2023-{{ new Date().getFullYear() }}</span>
      <span v-if="openSettings.copyright" class="tw:opacity-40">·</span>
      <span
        v-if="openSettings.copyright"
        class="tw:inline-flex tw:items-center tw:[&_a]:text-foreground tw:[&_a]:underline-offset-4 tw:hover:[&_a]:underline"
        v-html="DOMPurify.sanitize(openSettings.copyright)"
      />
    </div>
  </footer>
</template>
