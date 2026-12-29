<script setup lang="ts">
import { inject, onMounted, ref, watch } from 'vue'
import { Bell, BellOff } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'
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

const confirmEnablePush = () => {
    showPushConfirm.value = false
    toggle(true)
}
</script>

<template>
    <div class="tw:space-y-2">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-3" role="group" aria-labelledby="push-title">
            <span id="push-title" class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('pushTitle') }}</span>
            <UiButton
                size="sm"
                :variant="enabled ? 'outline' : 'brand'"
                :loading="busy"
                :disabled="busy || !supported"
                @click="toggleNotifications"
            >
                <BellOff v-if="enabled" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <Bell v-else class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t(enabled ? 'pushDisable' : 'pushEnable') }}</span>
            </UiButton>
        </div>
        <p v-if="hint" class="tw:m-0 tw:text-xs tw:text-muted-foreground">{{ t(hint) }}</p>
        <UiSeparator />
    </div>
    <UiDialog v-model:show="showPushConfirm" :title="t('pushTitle')" class="tw:max-w-[440px]">
        <p class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">{{ t('pushConfirm', { address: settings.address }) }}</p>
        <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
            <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showPushConfirm = false">{{ t('cancel') }}</UiButton>
            <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="busy" @click="confirmEnablePush">{{ t('pushEnable') }}</UiButton>
        </div>
    </UiDialog>
</template>
