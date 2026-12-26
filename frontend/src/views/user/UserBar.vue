<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang } from '../../utils'
import { resolveSupportedLocale } from '../../i18n/utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiCard from '@/components/ui/UiCard.vue'

const message = useMessage()
const route = useRoute()
const router = useRouter()

const {
    userSettings, userJwt
} = useGlobalState()

const { locale, t } = useScopedI18n('views.user.UserBar')

let isActive = true
const ready = ref(false)

const redirectIfUnauthenticated = async () => {
    if (!isActive || !ready.value) return
    if (userSettings.value.fetched && !(userJwt.value && userSettings.value.user_email)) {
        const targetLocale = resolveSupportedLocale(route.path.split('/')[1]) || locale.value
        await router.replace(getRouterPathWithLang('/user/login', targetLocale))
    }
}

watch(
    () => [userSettings.value.fetched, userJwt.value, userSettings.value.user_email],
    () => {
        void redirectIfUnauthenticated()
    }
)

onBeforeUnmount(() => {
    isActive = false
})

onMounted(async () => {
    try {
        await api.getUserOpenSettings(message)
        if (!userSettings.value.user_id) await api.getUserSettings(message)
    } finally {
        ready.value = true
        void redirectIfUnauthenticated()
    }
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
    </div>
</template>
