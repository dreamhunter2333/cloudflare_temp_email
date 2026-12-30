<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftRight, KeyRound } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import TelegramAddress from './TelegramAddress.vue'
import LocalAddress from './LocalAddress.vue'
import AddressManagement from '../user/AddressManagement.vue'
import { getRouterPathWithLang } from '../../utils'
import { resolveSupportedLocale } from '../../i18n/utils'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiDialog from '@/components/ui/UiDialog.vue'

const route = useRoute()
const router = useRouter()

const {
  jwt, settings, showAddressCredential, showAddressManageModal,
  isTelegram, addressPassword, showUserMailboxes, userSettings, mailboxScope
} = useGlobalState()

const { locale, t } = useScopedI18n('views.index.AddressBar')
const { t: accountT } = useScopedI18n('views.index.AccountSettings')

let isActive = true
const ready = ref(false)

const isSignedInWithUser = computed(() => Boolean(showUserMailboxes.value && userSettings.value.user_email))
const showUnifiedBar = computed(() => Boolean(settings.value.address || isSignedInWithUser.value))
const isAllScope = computed(() => isSignedInWithUser.value && mailboxScope.value === 'all')

const redirectIfUnauthenticated = async () => {
  if (!isActive || !ready.value) return
  if (settings.value.fetched && !settings.value.address && !isTelegram.value && !showUserMailboxes.value) {
    const targetLocale = resolveSupportedLocale(route.path.split('/')[1]) || locale.value
    await router.replace(getRouterPathWithLang('/login', targetLocale))
  }
}

watch(
  () => [settings.value.fetched, settings.value.address, isTelegram.value, showUserMailboxes.value, userSettings.value.user_email],
  () => {
    if (settings.value.fetched && !settings.value.address && isSignedInWithUser.value && mailboxScope.value !== 'all') {
      mailboxScope.value = 'all'
    }
    void redirectIfUnauthenticated()
  },
)

onBeforeUnmount(() => {
  isActive = false
})

onMounted(async () => {
  try {
    await api.getSettings()
    if (showUserMailboxes.value && !userSettings.value.user_id) {
      await api.getUserSettings()
    }
  } finally {
    ready.value = true
    if (!settings.value.address && isSignedInWithUser.value) {
      mailboxScope.value = 'all'
    }
    void redirectIfUnauthenticated()
  }
})
</script>

<template>
  <div>
    <div v-if="!settings.fetched" class="tw:my-2.5">
      <UiCard>
        <div class="tw:h-12 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
      </UiCard>
    </div>

    <div
      v-else-if="showUnifiedBar"
      class="tw:box-border tw:my-2.5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2 tw:shadow-xs"
    >
      <AddressSelect :show-all-option="true">
        <template #actions>
          <UiButton
            v-if="!isAllScope && settings.address"
            variant="ghost"
            size="sm"
            :title="accountT('showAddressCredential')"
            :aria-label="accountT('showAddressCredential')"
            class="tw:shrink-0 tw:px-2"
            @click="showAddressCredential = true"
          >
            <KeyRound class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          </UiButton>
          <UiButton
            class="address-manage tw:shrink-0 tw:whitespace-nowrap"
            size="sm"
            variant="outline"
            data-testid="address-manage-button"
            @click="showAddressManageModal = true"
          >
            <ArrowLeftRight class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('addressManage') }}</span>
          </UiButton>
          <slot name="extra-actions" />
        </template>
      </AddressSelect>
    </div>

    <div v-else-if="isTelegram">
      <TelegramAddress />
    </div>

    <div v-else-if="showUserMailboxes" class="tw:flex tw:justify-center tw:px-2 tw:py-4 tw:sm:py-6 tw:text-start">
      <UiCard class="tw:w-full tw:max-w-[900px] tw:shadow-xs">
        <AddressManagement />
      </UiCard>
    </div>

    <AddressCredentialModal
      v-model:show="showAddressCredential"
      :address="settings.address"
      :jwt="jwt"
      :address-password="addressPassword"
    />

    <UiDialog
      :show="showAddressManageModal"
      :title="t('addressManage')"
      class="tw:max-w-[760px]"
      @update:show="(val: boolean) => { showAddressManageModal = val }"
    >
      <TelegramAddress v-if="isTelegram" />
      <AddressManagement v-else-if="showUserMailboxes" />
      <LocalAddress v-else />
    </UiDialog>
  </div>
</template>
