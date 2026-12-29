<script setup lang="ts">
import { defineAsyncComponent, provide, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router'

import { useGlobalState } from '../store'
import { api } from '../api'
import { useIsMobile } from '../utils/composables'
import type { MailItem } from '../utils/email-parser'
import { Minimize2, Search } from '@lucide/vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'

import { useWebPush } from './index/useWebPush'
import AddressBar from './index/AddressBar.vue';
import MailBox from '../components/MailBox.vue';
import SendBox from '../components/SendBox.vue';
import AutoReply from './index/AutoReply.vue';
import AccountSettings from './index/AccountSettings.vue';
import Appearance from './common/Appearance.vue';
import Webhook from './index/Webhook.vue';
import Attachment from './index/Attachment.vue';
import About from './common/About.vue';
import SimpleIndex from './index/SimpleIndex.vue';

const { loading, settings, openSettings, indexTab, globalTabplacement, useSimpleIndex, inboxShowTotal } = useGlobalState()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()
provide('webPush', useWebPush())

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./index/SendMail.vue')
    .finally(() => loading.value = false);
});

const { t } = useScopedI18n('views.Index')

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

const missingMail = ref(false)
const fetchMailData = async (limit: number, offset: number): Promise<FetchMailResult> => {
  if (Number(mailIdQuery.value) > 0) {
    const query = mailBoxKey.value
    const singleMail = await api.fetch<MailboxItem | null>(`/api/mail/${mailIdQuery.value}`);
    if (query === mailBoxKey.value) missingMail.value = !singleMail;
    if (singleMail) return { results: [singleMail], count: 1 };
    return { results: [], count: 0 };
  }
  const pagination = inboxShowTotal.value ? '' : '&pagination=simple';
  return await api.fetch<FetchMailResult>(`/api/mails?limit=${limit}&offset=${offset}${pagination}`);
};

const deleteMail = async (curMailId: string | number): Promise<void> => {
  await api.fetch(`/api/mails/${curMailId}`, { method: 'DELETE' });
};

const updateMailReadStatus = async (id: string | number, isUnread: boolean): Promise<void> => {
  await api.fetch(`/api/mails/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ isUnread }),
    showLoading: false
  })
}

const deleteSenboxMail = async (curMailId: string | number): Promise<void> => {
  await api.fetch(`/api/sendbox/${curMailId}`, { method: 'DELETE' });
};

const fetchSenboxData = async (limit: number, offset: number): Promise<FetchSentMailResult> => {
  return await api.fetch<FetchSentMailResult>(`/api/sendbox?limit=${limit}&offset=${offset}`);
};

const saveToS3 = async (mail_id: string | number, filename: string, blob: Blob): Promise<void> => {
  try {
    const { url } = await api.fetch<{ url: string }>(`/api/attachment/put_url`, {
      method: 'POST',
      body: JSON.stringify({ key: `${mail_id}/${filename}` })
    });
    // upload to s3 by formdata
    const formData = new FormData();
    formData.append(filename, blob);
    await fetch(url, {
      method: 'PUT',
      body: formData
    });
    message.success(t('saveToS3Success'));
  } catch (error: unknown) {
    console.error(error);
    message.error(error instanceof Error ? error.message || "save to s3 error" : String(error));
  }
}

const mailBoxKey = ref<string | number>("")
const mailIdQuery = ref("")
const showMailIdQuery = ref(false)

const queryMail = () => {
  missingMail.value = false;
  mailBoxKey.value = Date.now();
}

const enterSimpleMode = () => {
  if (showMailIdQuery.value) {
    router.replace({ query: { ...route.query, mail_id: undefined }, hash: route.hash })
  }
  useSimpleIndex.value = true
}

watch(() => route.query.mail_id, (mailId) => {
  const normalizedMailId = Array.isArray(mailId) ? mailId[0] : mailId;
  if (!normalizedMailId) {
    showMailIdQuery.value = false;
    mailIdQuery.value = "";
  } else {
    indexTab.value = 'mailbox';
    showMailIdQuery.value = true;
    mailIdQuery.value = normalizedMailId;
  }
  queryMail();
}, { immediate: true })
</script>

<template>
  <div>
    <div v-if="useSimpleIndex && !showMailIdQuery">
      <SimpleIndex :key="Number(inboxShowTotal)" />
    </div>
    <div v-else>
      <AddressBar />
      <n-tabs v-if="settings.address" type="card" v-model:value="indexTab" :placement="globalTabplacement"
        :tab-style="isMobile ? { paddingInline: 'clamp(5px, 10vw - 27px, 10px)' } : undefined">
        <template #prefix v-if="!isMobile">
          <UiButton variant="outline" size="sm" @click="enterSimpleMode">
            <Minimize2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('enterSimpleMode') }}</span>
          </UiButton>
        </template>
        <n-tab-pane name="mailbox" :tab="t('inbox')">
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
          <MailBox :key="`${mailBoxKey}:${inboxShowTotal}`" :showEMailTo="false" :showReply="openSettings.enableSendMail" :showSaveS3="openSettings.isS3Enabled"
            :saveToS3="saveToS3" :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
            :fetchMailData="fetchMailData" :deleteMail="deleteMail" :showFilterInput="true"
            :enableMailReadStatus="openSettings.enableMailReadStatus" :updateMailReadStatus="updateMailReadStatus"
            :enableMailProcessing="settings.enableMailProcessing || settings.enableCustomMailProcessing" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableSendMail" name="sendbox" :tab="t('sendbox')">
          <SendBox :fetchMailData="fetchSenboxData" :enableUserDeleteEmail="openSettings.enableUserDeleteEmail"
            :deleteMail="deleteSenboxMail" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableSendMail" name="sendmail" :tab="t('sendmail')">
          <SendMail />
        </n-tab-pane>
        <n-tab-pane name="accountSettings" :tab="t('mailboxSettings')">
          <AccountSettings />
        </n-tab-pane>
        <n-tab-pane name="appearance" :tab="t('appearance')">
          <Appearance :showUseSimpleIndex="true" />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableAutoReply" name="auto_reply" :tab="t('auto_reply')">
          <AutoReply />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableWebhook" name="webhook" :tab="t('webhookSettings')">
          <Webhook />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.isS3Enabled" name="s3_attachment" :tab="t('s3Attachment')">
          <Attachment />
        </n-tab-pane>
        <n-tab-pane v-if="openSettings.enableIndexAbout" name="about" :tab="t('about')">
          <About />
        </n-tab-pane>
      </n-tabs>
    </div>
  </div>
</template>
