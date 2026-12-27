<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useNotification } from 'naive-ui'
import { User } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import Login from './common/Login.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

const router = useRouter()
const message = useMessage()
const notification = useNotification()

const { jwt, settings, openSettings, isTelegram, showUserSystem, showUserMailboxes } = useGlobalState()
const { locale, t } = useScopedI18n('views.index.AddressBar')

const onUserLogin = async () => {
  await router.push(getRouterPathWithLang('/user', locale.value))
}

let isActive = true
const redirectIfAuthenticated = async () => {
  if (!isActive) return
  if (settings.value.address || isTelegram.value || showUserMailboxes.value) {
    await router.replace(getRouterPathWithLang('/', locale.value))
  }
}

onBeforeUnmount(() => {
  isActive = false
})

watch(
  () => [settings.value.address, isTelegram.value, showUserMailboxes.value],
  () => {
    void redirectIfAuthenticated()
  },
  { immediate: true }
)

onMounted(async () => {
  if (!openSettings.value.fetched) {
    await api.getOpenSettings(message, notification)
  }
  if (!settings.value.fetched) {
    await api.getSettings()
  }
  await redirectIfAuthenticated()
})
</script>

<template>
  <div data-testid="mailbox-login-page" class="tw:flex tw:justify-center tw:min-[352px]:px-3 tw:py-6 tw:sm:py-10 tw:text-start">
    <UiCard class="tw:w-full tw:max-w-[420px] tw:shadow-sm" :padded="false">
      <div class="tw:p-6 tw:max-[375px]:px-3 tw:sm:p-7">
        <UiAlert v-if="jwt && settings.fetched && !settings.address" variant="warning" closable class="tw:mb-4">
          <span>{{ t('fetchAddressError') }}</span>
        </UiAlert>
        <Login />
        <template v-if="showUserSystem">
          <UiSeparator class="tw:my-5" />
          <UiButton variant="secondary" size="md" block @click="onUserLogin">
            <User class="tw:h-4 tw:w-4 tw:shrink-0" />
            <span>{{ t('userCenter') }}</span>
          </UiButton>
        </template>
      </div>
    </UiCard>
  </div>
</template>
