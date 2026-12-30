<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang } from '../utils'
import { resolveSupportedLocale } from '../i18n/utils'
import UiCard from '@/components/ui/UiCard.vue'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const { locale } = useScopedI18n('views.User')

const {
  userJwt, userSettings, userTab, indexTab, mailboxScope,
  showUserAccountDrawer, userAccountDrawerTab, showAddressManageModal
} = useGlobalState()

onMounted(async () => {
  const targetLocale = resolveSupportedLocale(route.path.split('/')[1]) || locale.value
  await api.getUserOpenSettings(message)
  if (userJwt.value && !userSettings.value.user_id) {
    await api.getUserSettings(message)
  }

  if (!(userJwt.value && userSettings.value.user_email)) {
    await router.replace(getRouterPathWithLang('/user/login', targetLocale))
    return
  }

  mailboxScope.value = 'all'
  if (userTab.value === 'user_settings') {
    userAccountDrawerTab.value = 'settings'
    showUserAccountDrawer.value = true
  } else if (userTab.value === 'bind_address') {
    userAccountDrawerTab.value = 'bind'
    showUserAccountDrawer.value = true
  } else if (userTab.value === 'user_sendbox') {
    indexTab.value = 'sendbox'
  } else if (userTab.value === 'user_send_mail') {
    indexTab.value = 'sendmail'
  } else if (userTab.value === 'address_management') {
    indexTab.value = 'mailbox'
    showAddressManageModal.value = true
  } else {
    indexTab.value = 'mailbox'
  }

  await router.replace(getRouterPathWithLang('/', targetLocale))
})
</script>

<template>
  <div class="tw:my-3">
    <UiCard>
      <div class="tw:h-32 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
    </UiCard>
  </div>
</template>
