<script setup lang="ts">
import { computed, defineAsyncComponent, provide, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router'
import {
  Bot, Inbox, Layers, Link2, Minimize2, Paperclip, PenSquare, Search, Send, Settings, UserCog, Webhook as WebhookIcon
} from '@lucide/vue'

import { useGlobalState } from '../store'
import { api } from '../api'
import { useIsMobile } from '../utils/composables'
import type { MailItem } from '../utils/email-parser'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiTabs, { type UiTabItem } from '@/components/ui/UiTabs.vue'

import { useWebPush } from './index/useWebPush'
import AddressBar from './index/AddressBar.vue'
import MailBox from '../components/MailBox.vue'
import SendBox from '../components/SendBox.vue'
import AutoReply from './index/AutoReply.vue'
import AccountSettings from './index/AccountSettings.vue'
import Webhook from './index/Webhook.vue'
import Attachment from './index/Attachment.vue'
import SimpleIndex from './index/SimpleIndex.vue'
import UserMailBox from './user/UserMailBox.vue'
import UserSendBox from './user/UserSendBox.vue'
import AddressManagement from './user/AddressManagement.vue'
import UserSettingsPage from './user/UserSettings.vue'
import BindAddress from './user/BindAddress.vue'
import LocalAddress from './index/LocalAddress.vue'
import TelegramAddress from './index/TelegramAddress.vue'

const {
  loading, settings, openSettings, indexTab, globalTabplacement, useSimpleIndex,
  inboxShowTotal, showUserMailboxes, userSettings, mailboxScope, isTelegram
} = useGlobalState()
if (indexTab.value === 'appearance' || indexTab.value === 'about') indexTab.value = 'mailbox'
const message = useMessage()
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()
provide('webPush', useWebPush())

const SendMail = defineAsyncComponent(() => {
  loading.value = true
  return import('./index/SendMail.vue')
    .finally(() => { loading.value = false })
})

const { t } = useScopedI18n('views.Index')
const { t: userT } = useScopedI18n('views.User')
const { t: userMailT } = useScopedI18n('views.user.UserSendBox')

interface MailboxItem extends MailItem {
  id: string | number
  is_unread?: number
  checked?: boolean
}

interface FetchMailResult {
  results: MailboxItem[]
  count?: number
  hasMore?: boolean
}

interface SentMailItem {
  id: string | number
  address: string
  raw: string
  created_at: string
  to_mail?: string
  subject?: string
  is_html?: boolean
  content?: string
  checked?: boolean
}

interface FetchSentMailResult {
  results: SentMailItem[]
  count: number
}

const isAllScope = computed(
  () => Boolean(showUserMailboxes.value && userSettings.value.user_email && mailboxScope.value === 'all'),
)

const hasWorkspace = computed(() => Boolean(settings.value.address || isAllScope.value))

const effectivePlacement = computed<'top' | 'bottom' | 'left' | 'right'>(() => (
  isMobile.value ? 'top' : globalTabplacement.value
))

const workspaceLayoutClass = computed(() => {
  if (effectivePlacement.value === 'left') return 'tw:flex tw:flex-row tw:items-start tw:gap-4'
  if (effectivePlacement.value === 'right') return 'tw:flex tw:flex-row-reverse tw:items-start tw:gap-4'
  if (effectivePlacement.value === 'bottom') return 'tw:flex tw:flex-col-reverse tw:gap-3'
  return 'tw:flex tw:flex-col tw:gap-3'
})

const tabItems = computed<UiTabItem[]>(() => {
  if (isAllScope.value) {
    const items: UiTabItem[] = [
      { value: 'mailbox', label: t('inbox'), icon: Inbox },
    ]
    if (openSettings.value.enableSendMail) {
      items.push(
        { value: 'sendbox', label: userMailT('sendbox'), icon: Send },
        { value: 'sendmail', label: t('sendmail'), icon: PenSquare },
      )
    }
    items.push(
      { value: 'address_management', label: userT('address_management'), icon: Layers },
      { value: 'user_settings', label: userT('user_settings'), icon: UserCog },
      { value: 'bind_address', label: userT('bind_address'), icon: Link2 },
    )
    return items
  }

  const items: UiTabItem[] = [
    { value: 'mailbox', label: t('inbox'), icon: Inbox },
  ]
  if (openSettings.value.enableSendMail) {
    items.push(
      { value: 'sendbox', label: t('sendbox'), icon: Send },
      { value: 'sendmail', label: t('sendmail'), icon: PenSquare },
    )
  }
  items.push({ value: 'accountSettings', label: t('mailboxSettings'), icon: Settings })
  if (openSettings.value.enableAutoReply) {
    items.push({ value: 'auto_reply', label: t('auto_reply'), icon: Bot })
  }
  if (openSettings.value.enableWebhook) {
    items.push({ value: 'webhook', label: t('webhookSettings'), icon: WebhookIcon })
  }
  if (openSettings.value.isS3Enabled) {
    items.push({ value: 's3_attachment', label: t('s3Attachment'), icon: Paperclip })
  }
  return items
})

const inlineExtraTabs = new Set(['address_management', 'user_settings', 'bind_address'])

watch(tabItems, (items) => {
  if (items.length > 0 && !items.some(item => item.value === indexTab.value) && !inlineExtraTabs.has(indexTab.value)) {
    indexTab.value = items[0].value
  }
}, { immediate: true })

const missingMail = ref(false)
const fetchMailData = async (limit: number, offset: number): Promise<FetchMailResult> => {
  if (Number(mailIdQuery.value) > 0) {
    const query = mailBoxKey.value
    const singleMail = await api.fetch<MailboxItem | null>(`/api/mail/${mailIdQuery.value}`)
    if (query === mailBoxKey.value) missingMail.value = !singleMail
    if (singleMail) return { results: [singleMail], count: 1 }
    return { results: [], count: 0 }
  }
  const pagination = inboxShowTotal.value ? '' : '&pagination=simple'
  return await api.fetch<FetchMailResult>(`/api/mails?limit=${limit}&offset=${offset}${pagination}`)
}

const deleteMail = async (curMailId: string | number): Promise<void> => {
  await api.fetch(`/api/mails/${curMailId}`, { method: 'DELETE' })
}

const updateMailReadStatus = async (id: string | number, isUnread: boolean): Promise<void> => {
  await api.fetch(`/api/mails/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ isUnread }),
    showLoading: false
  })
}

const deleteSenboxMail = async (curMailId: string | number): Promise<void> => {
  await api.fetch(`/api/sendbox/${curMailId}`, { method: 'DELETE' })
}

const fetchSenboxData = async (limit: number, offset: number): Promise<FetchSentMailResult> => {
  return await api.fetch<FetchSentMailResult>(`/api/sendbox?limit=${limit}&offset=${offset}`)
}

const saveToS3 = async (mail_id: string | number, filename: string, blob: Blob): Promise<void> => {
  try {
    const { url } = await api.fetch<{ url: string }>(`/api/attachment/put_url`, {
      method: 'POST',
      body: JSON.stringify({ key: `${mail_id}/${filename}` })
    })
    const formData = new FormData()
    formData.append(filename, blob)
    await fetch(url, {
      method: 'PUT',
      body: formData
    })
    message.success(t('saveToS3Success'))
  } catch (error: unknown) {
    console.error(error)
    message.error(error instanceof Error ? error.message || 'save to s3 error' : String(error))
  }
}

const mailBoxKey = ref<string | number>('')
const mailIdQuery = ref('')
const showMailIdQuery = ref(false)

const queryMail = () => {
  missingMail.value = false
  mailBoxKey.value = Date.now()
}

const enterSimpleMode = () => {
  if (showMailIdQuery.value) {
    router.replace({ query: { ...route.query, mail_id: undefined }, hash: route.hash })
  }
  useSimpleIndex.value = true
}

watch(() => route.query.mail_id, (mailId) => {
  const normalizedMailId = Array.isArray(mailId) ? mailId[0] : mailId
  if (!normalizedMailId) {
    showMailIdQuery.value = false
    mailIdQuery.value = ''
  } else {
    mailboxScope.value = 'single'
    indexTab.value = 'mailbox'
    showMailIdQuery.value = true
    mailIdQuery.value = normalizedMailId
  }
  queryMail()
}, { immediate: true })
</script>

<template>
  <div>
    <div v-if="useSimpleIndex && !showMailIdQuery && !isAllScope">
      <SimpleIndex :key="Number(inboxShowTotal)" />
    </div>
    <div v-else>
      <AddressBar>
        <template #extra-actions>
          <UiButton
            v-if="!isMobile && !isAllScope && settings.address"
            variant="ghost"
            size="sm"
            class="tw:shrink-0 tw:whitespace-nowrap"
            @click="enterSimpleMode"
          >
            <Minimize2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('enterSimpleMode') }}</span>
          </UiButton>
        </template>
      </AddressBar>

      <div v-if="hasWorkspace" :class="workspaceLayoutClass" class="tw:mt-2">
        <UiTabs
          v-model="indexTab"
          :items="tabItems"
          variant="underline"
          :placement="effectivePlacement"
        />

        <div class="tw:min-w-0 tw:flex-1">
          <!-- Inline Address Management & User Views (no extra modals/drawers) -->
          <template v-if="indexTab === 'address_management'">
            <div data-testid="inline-address-management">
              <TelegramAddress v-if="isTelegram" />
              <AddressManagement v-else-if="showUserMailboxes" />
              <LocalAddress v-else />
            </div>
          </template>
          <UserSettingsPage v-else-if="indexTab === 'user_settings' && showUserMailboxes" />
          <BindAddress v-else-if="indexTab === 'bind_address' && showUserMailboxes" />

          <!-- Aggregated "All Mailboxes" Scope (Signed-in User) -->
          <template v-else-if="isAllScope">
            <UserMailBox v-if="indexTab === 'mailbox'" />
            <UserSendBox v-else-if="indexTab === 'sendbox' && openSettings.enableSendMail" mode="sendbox" />
            <UserSendBox
              v-else-if="indexTab === 'sendmail' && openSettings.enableSendMail"
              mode="send_mail"
              @sent="indexTab = 'sendbox'"
            />
          </template>

          <!-- Single Mailbox Scope -->
          <template v-else-if="settings.address">
            <div v-if="indexTab === 'mailbox'">
              <div v-if="showMailIdQuery" class="tw:mb-3 tw:space-y-2">
                <div class="tw:flex tw:items-center tw:gap-2">
                  <UiInput v-model="mailIdQuery" size="sm" clearable @enter="queryMail" class="tw:flex-1">
                    <template #prefix>
                      <Search class="tw:h-3.5 tw:w-3.5" />
                    </template>
                  </UiInput>
                  <UiButton variant="brand" size="sm" @click="queryMail">
                    {{ t('query') }}
                  </UiButton>
                </div>
                <UiAlert v-if="missingMail" variant="warning">{{ t('missingMail') }}</UiAlert>
              </div>
              <MailBox
                :key="`${mailBoxKey}:${inboxShowTotal}`"
                :showEMailTo="false"
                :showReply="openSettings.enableSendMail"
                :showSaveS3="openSettings.isS3Enabled"
                :saveToS3="saveToS3"
                :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
                :fetchMailData="fetchMailData"
                :deleteMail="deleteMail"
                :showFilterInput="true"
                :enableMailReadStatus="openSettings.enableMailReadStatus"
                :updateMailReadStatus="updateMailReadStatus"
                :enableMailProcessing="settings.enableMailProcessing || settings.enableCustomMailProcessing"
              />
            </div>

            <SendBox
              v-else-if="indexTab === 'sendbox' && openSettings.enableSendMail"
              :fetchMailData="fetchSenboxData"
              :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
              :deleteMail="deleteSenboxMail"
            />
            <SendMail v-else-if="indexTab === 'sendmail' && openSettings.enableSendMail" />
            <AccountSettings v-else-if="indexTab === 'accountSettings'" />
            <AutoReply v-else-if="indexTab === 'auto_reply' && openSettings.enableAutoReply" />
            <Webhook v-else-if="indexTab === 'webhook' && openSettings.enableWebhook" />
            <Attachment v-else-if="indexTab === 's3_attachment' && openSettings.isS3Enabled" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
