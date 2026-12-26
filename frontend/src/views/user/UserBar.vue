<script setup lang="ts">
import { onMounted } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import UserLogin from './UserLogin.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiCard from '@/components/ui/UiCard.vue'

const message = useMessage()

const {
    userSettings, userJwt
} = useGlobalState()

const { t } = useScopedI18n('views.user.UserBar')

onMounted(async () => {
    await api.getUserOpenSettings(message)
    if (!userSettings.value.user_id) await api.getUserSettings(message)
})
</script>

<template>
    <div>
        <div v-if="!userSettings.fetched" class="tw:my-3">
            <UiCard>
                <div class="tw:h-52 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
            </UiCard>
        </div>
        <div v-else-if="userJwt && userSettings.user_email" class="tw:my-3">
            <UiAlert variant="info" class="tw:justify-center tw:text-center">
                <span>
                    <strong>{{ t('currentUser') }} {{ userSettings.user_email }}</strong>
                </span>
            </UiAlert>
        </div>
        <div v-else class="tw:flex tw:justify-center tw:px-3 tw:py-6 tw:sm:py-10 tw:text-start">
            <UiCard class="tw:w-full tw:max-w-[420px] tw:shadow-sm" :padded="false">
                <div class="tw:p-6 tw:sm:p-7">
                    <UiAlert v-if="userJwt" variant="warning" closable class="tw:mb-4">
                        <span>{{ t('fetchUserSettingsError') }}</span>
                    </UiAlert>
                    <UserLogin />
                </div>
            </UiCard>
        </div>
    </div>
</template>
