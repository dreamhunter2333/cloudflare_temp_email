<script setup lang="ts">
import { inject, onMounted, ref, watch } from 'vue'
import { NotificationsOutlined, NotificationsOffOutlined } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'
import type { useWebPush } from './useWebPush'

const { t } = useScopedI18n('views.index.AccountSettings')
const { settings } = useGlobalState()
const { enabled, busy, supported, hint, toggle, check } = inject<ReturnType<typeof useWebPush>>('webPush')!
const showPushConfirm = ref(false)

onMounted(check)
watch(() => settings.value.address, () => { showPushConfirm.value = false })

const toggleNotifications = () => {
    if (enabled.value) return toggle(false)
    showPushConfirm.value = true
}
</script>

<template>
    <n-flex align="center" justify="space-between" :wrap="false" role="group" aria-labelledby="push-title">
        <n-text id="push-title" strong>{{ t('pushTitle') }}</n-text>
        <n-button size="small" secondary :type="enabled ? 'default' : 'primary'"
            :loading="busy" :disabled="busy || !supported" @click="toggleNotifications">
            <template #icon>
                <n-icon :component="enabled ? NotificationsOffOutlined : NotificationsOutlined" />
            </template>
            {{ t(enabled ? 'pushDisable' : 'pushEnable') }}
        </n-button>
    </n-flex>
    <n-modal v-model:show="showPushConfirm" preset="dialog" :title="t('pushTitle')" :show-icon="false"
        :negative-text="t('cancel')" :positive-text="t('pushEnable')" @positive-click="toggle(true)">
        <span style="overflow-wrap: anywhere">{{ t('pushConfirm', { address: settings.address }) }}</span>
    </n-modal>
    <n-text v-if="hint" depth="2">{{ t(hint) }}</n-text>
    <n-divider style="margin: 14px 0 0" />
</template>
