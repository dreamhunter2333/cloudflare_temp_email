<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import UserLogin from './user/UserLogin.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiCard from '@/components/ui/UiCard.vue'

const route = useRoute()
const router = useRouter()
const message = useMessage()

const { userSettings, userJwt } = useGlobalState()
const { locale, t } = useScopedI18n('views.user.UserBar')

const getPostLoginRedirect = () => {
  const raw = Array.isArray(route.query.redirect) ? route.query.redirect[0] : route.query.redirect
  if (
    typeof raw === 'string'
    && raw.startsWith('/')
    && !raw.startsWith('//')
    && !raw.includes('\\')
    && !/[\u0000-\u001f\u007f]/.test(raw)
  ) {
    return raw
  }
  return getRouterPathWithLang('/user', locale.value)
}

let isActive = true
const redirectIfAuthenticated = async () => {
  if (!isActive) return
  if (userJwt.value && userSettings.value.user_email) {
    await router.replace(getPostLoginRedirect())
  }
}

onBeforeUnmount(() => {
  isActive = false
})

watch(
  () => [userJwt.value, userSettings.value.user_email],
  () => {
    void redirectIfAuthenticated()
  },
  { immediate: true }
)

onMounted(async () => {
  await api.getUserOpenSettings(message)
  if (!userSettings.value.fetched || (!userSettings.value.user_id && userJwt.value)) {
    await api.getUserSettings(message)
  }
  await redirectIfAuthenticated()
})
</script>

<template>
  <div data-testid="user-login-page" class="tw:flex tw:justify-center tw:px-3 tw:py-6 tw:sm:py-10 tw:text-start">
    <UiCard class="tw:w-full tw:max-w-[420px] tw:shadow-sm" :padded="false">
      <div class="tw:p-6 tw:sm:p-7">
        <UiAlert v-if="userJwt && userSettings.fetched && !userSettings.user_email" variant="warning" closable class="tw:mb-4">
          <span>{{ t('fetchUserSettingsError') }}</span>
        </UiAlert>
        <UserLogin />
      </div>
    </UiCard>
  </div>
</template>
