<script setup lang="ts">
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'
import UiAlert from '@/components/ui/UiAlert.vue'

const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.common.AdminContact')
</script>

<template>
    <UiAlert v-if="openSettings.adminContact" variant="info">
        <span>{{ t('adminContact', { msg: openSettings.adminContact }) }}</span>
    </UiAlert>
</template>
