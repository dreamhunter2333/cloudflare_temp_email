<script setup lang="ts">
import { MessageSquare } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'

const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.common.AdminContact')
</script>

<template>
    <div
        v-if="openSettings.adminContact"
        role="note"
        class="tw:box-border tw:flex tw:items-start tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-muted/45 tw:px-3.5 tw:py-3 tw:text-start tw:text-xs tw:leading-relaxed tw:text-foreground tw:wrap-anywhere"
    >
        <div
            class="tw:mt-0.5 tw:grid tw:h-6 tw:w-6 tw:shrink-0 tw:place-items-center tw:rounded-md tw:bg-brand-soft tw:text-brand"
        >
            <MessageSquare class="tw:h-3.5 tw:w-3.5" />
        </div>
        <span class="tw:min-w-0 tw:flex-1 tw:self-center">{{ t('adminContact', { msg: openSettings.adminContact }) }}</span>
    </div>
</template>
