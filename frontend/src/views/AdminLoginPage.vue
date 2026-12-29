<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useNotification } from 'naive-ui'
import { ShieldCheck } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getErrorMessage, getRouterPathWithLang, hashPassword } from '../utils'
import Turnstile from '../components/Turnstile.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiInput from '@/components/ui/UiInput.vue'

const router = useRouter()
const message = useMessage()
const notification = useNotification()

const {
  adminAuth, showAdminAuth, loading, showAdminPage,
  userSettings, openSettings
} = useGlobalState()

const { t, locale } = useScopedI18n('views.Admin')

const tmpAdminAuth = ref('')
const cfToken = ref('')
const turnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)
const passwordInputId = `${useId()}-admin-password`

let isActive = true
const redirectIfAuthenticated = async () => {
  if (!isActive) return
  if (openSettings.value.fetched && userSettings.value.fetched && showAdminPage.value && !showAdminAuth.value) {
    await router.replace(getRouterPathWithLang('/admin-portal', locale.value))
  }
}

onBeforeUnmount(() => {
  isActive = false
})

watch(
  () => [openSettings.value.fetched, userSettings.value.fetched, showAdminPage.value, showAdminAuth.value],
  () => {
    void redirectIfAuthenticated()
  },
  { immediate: true }
)

const authFunc = async () => {
  if (!tmpAdminAuth.value) return
  try {
    await api.fetch('/open_api/admin_login', {
      method: 'POST',
      body: JSON.stringify({
        password: await hashPassword(tmpAdminAuth.value),
        cf_token: cfToken.value
      })
    })
    adminAuth.value = tmpAdminAuth.value
    showAdminAuth.value = false
    if (isActive) {
      await router.replace(getRouterPathWithLang('/admin-portal', locale.value))
    }
  } catch (error) {
    message.error(getErrorMessage(error))
    turnstileRef.value?.refresh?.()
  }
}

onMounted(async () => {
  if (!openSettings.value.fetched) await api.getOpenSettings(message, notification)
  if (!userSettings.value.fetched) await api.getUserSettings(message)
  await redirectIfAuthenticated()
})
</script>

<template>
  <div data-testid="admin-login-page" class="tw:flex tw:justify-center tw:px-3 tw:py-6 tw:sm:py-10 tw:text-start">
    <UiCard class="tw:w-full tw:max-w-[420px] tw:shadow-sm" :padded="false">
      <div class="tw:p-6 tw:sm:p-7">
        <div v-if="openSettings.fetched && userSettings.fetched" class="tw:space-y-5">
          <div class="tw:space-y-1.5">
            <div class="tw:flex tw:items-center tw:gap-2.5">
              <span class="tw:grid tw:h-8 tw:w-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
                <ShieldCheck class="tw:h-4 tw:w-4" />
              </span>
              <h2 class="tw:m-0 tw:text-xl tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
                {{ t('accessHeader') }}
              </h2>
            </div>
            <p class="tw:m-0 tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:wrap-anywhere">
              {{ t('accessTip') }}
            </p>
          </div>

          <form class="tw:space-y-4" @submit.prevent="authFunc">
            <div class="tw:space-y-1.5">
              <label :for="passwordInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                {{ t('accessHeader') }} <span class="tw:text-destructive">*</span>
              </label>
              <UiInput
                :input-id="passwordInputId"
                v-model="tmpAdminAuth"
                type="password"
                show-password-toggle
                autocomplete="current-password"
                required
              />
            </div>

            <div v-if="openSettings.enableGlobalTurnstileCheck">
              <Turnstile ref="turnstileRef" v-model:value="cfToken" />
            </div>

            <div class="tw:pt-1">
              <UiButton type="submit" variant="brand" size="lg" block :loading="loading">
                <span>{{ t('ok') }}</span>
              </UiButton>
            </div>
          </form>
        </div>
        <div v-else class="tw:h-48 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
      </div>
    </UiCard>
  </div>
</template>
