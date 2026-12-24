<script setup>
import { computed, defineAsyncComponent, provide, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router'

import { useGlobalState } from '../store'
import { api } from '../api'
import { useIsMobile } from '../utils/composables'
import { FullscreenExitOutlined } from '@vicons/material'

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

const { loading, jwt, settings, openSettings, indexTab, globalTabplacement, useSimpleIndex, inboxShowTotal } = useGlobalState()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()
provide('webPush', useWebPush())

watch(jwt, async token => {
  // A failed switch leaves fetched=true but no verified mailbox. Try the next token.
  if (!token || (settings.value.fetched && settings.value.address)) return
  try {
    await api.getSettings()
  } catch (error) {
    if (jwt.value === token) message.error(error.message)
  }
})

// Keep the reader while a replacement token is being validated. A confirmed
// mailbox change remounts it, cancelling the previous reader's pending page.
const simpleMailbox = computed(previous => settings.value.fetched
  ? (settings.value.address ? `${settings.value.addressId}:${settings.value.address}` : undefined)
  : previous)

const SendMail = defineAsyncComponent(() => {
  loading.value = true;
  return import('./index/SendMail.vue')
    .finally(() => loading.value = false);
});

const { t } = useScopedI18n('views.Index')

const missingMail = ref(false)
const fetchMailData = async (limit, offset) => {
  if (mailIdQuery.value > 0) {
    const query = mailBoxKey.value
    const singleMail = await api.fetch(`/api/mail/${mailIdQuery.value}`);
    if (query === mailBoxKey.value) missingMail.value = !singleMail;
    if (singleMail) return { results: [singleMail], count: 1 };
    return { results: [], count: 0 };
  }
  const pagination = inboxShowTotal.value ? '' : '&pagination=simple';
  return await api.fetch(`/api/mails?limit=${limit}&offset=${offset}${pagination}`);
};

const deleteMail = async (curMailId) => {
  await api.fetch(`/api/mails/${curMailId}`, { method: 'DELETE' });
};

const updateMailReadStatus = async (id, isUnread) => {
  await api.fetch(`/api/mails/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ isUnread }),
    showLoading: false
  })
}

const deleteSenboxMail = async (curMailId) => {
  await api.fetch(`/api/sendbox/${curMailId}`, { method: 'DELETE' });
};

const fetchSenboxData = async (limit, offset) => {
  return await api.fetch(`/api/sendbox?limit=${limit}&offset=${offset}`);
};

const saveToS3 = async (mail_id, filename, blob) => {
  try {
    const { url } = await api.fetch(`/api/attachment/put_url`, {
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
  } catch (error) {
    console.error(error);
    message.error(error.message || "save to s3 error");
  }
}

const mailBoxKey = ref("")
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

watch(() => route.query.mail_id, () => {
  if (!route.query.mail_id) {
    showMailIdQuery.value = false;
    mailIdQuery.value = "";
  } else {
    indexTab.value = 'mailbox';
    showMailIdQuery.value = true;
    mailIdQuery.value = route.query.mail_id;
  }
  queryMail();
}, { immediate: true })
</script>

<template>
  <div>
    <div v-if="useSimpleIndex && !showMailIdQuery">
      <SimpleIndex :key="`${simpleMailbox}:${inboxShowTotal}`" />
    </div>
    <div v-else>
      <AddressBar />
      <n-tabs v-if="settings.address" :key="`${settings.addressId}:${settings.address}`" type="card" v-model:value="indexTab" :placement="globalTabplacement">
        <template #prefix v-if="!isMobile">
          <n-button @click="enterSimpleMode" tertiary size="small">
            <template #icon>
              <n-icon>
                <FullscreenExitOutlined />
              </n-icon>
            </template>
            {{ t('enterSimpleMode') }}
          </n-button>
        </template>
        <n-tab-pane name="mailbox" :tab="t('inbox')">
          <div v-if="showMailIdQuery" style="margin-bottom: 10px;">
            <n-input-group>
              <n-input v-model:value="mailIdQuery" />
              <n-button @click="queryMail" type="primary" tertiary>
                {{ t('query') }}
              </n-button>
            </n-input-group>
            <n-text v-if="missingMail" type="warning">{{ t('missingMail') }}</n-text>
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
