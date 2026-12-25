<script setup lang="ts">
import { watch, onMounted, ref, onBeforeUnmount, computed, type PropType } from "vue";
import { useMessage, useThemeVars } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { CloudDownloadRound, ArrowBackIosNewFilled, ArrowForwardIosFilled, InboxRound } from '@vicons/material'
import { useIsMobile } from '../utils/composables'
import { processItem, type MailItem } from '../utils/email-parser'
import { buildReplyModel, buildForwardModel } from '../utils/mail-actions'
import { useMailboxSplit } from '../utils/mailbox-split'
import MailContentRenderer from "./MailContentRenderer.vue";
import MailSummary from "./MailSummary.vue";
import InboxPagination from "./InboxPagination.vue";
import type { MailTranslationState } from "./mail-ai-processing/useMailProcessing";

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

interface PaginationState {
  page: number
  pageSize: number
}

interface MultiActionDownloadZip {
  url?: string
  filename?: string
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message) {
    return error.message;
  }
  return "error";
}

const message = useMessage()
const themeVars = useThemeVars()
const isMobile = useIsMobile()

const props = defineProps({
  enableUserDeleteEmail: {
    type: Boolean,
    default: false,
    required: false
  },
  showEMailTo: {
    type: Boolean,
    default: true,
    required: false
  },
  credential: String,
  fetchMailData: {
    type: Function as PropType<(limit: number, offset: number) => Promise<FetchMailResult>>,
    default: () => Promise.resolve({ results: [] }),
    required: true
  },
  deleteMail: {
    type: Function as PropType<(id: string | number) => Promise<void>>,
    default: () => Promise.resolve(),
    required: false
  },
  showReply: {
    type: Boolean,
    default: false,
    required: false
  },
  showSaveS3: {
    type: Boolean,
    default: false,
    required: false
  },
  saveToS3: {
    type: Function as PropType<(mail_id: string | number, filename: string, blob: Blob) => Promise<void>>,
    default: (_mail_id: string | number, _filename: string, _blob: Blob) => Promise.resolve(),
    required: false
  },
  showFilterInput: {
    type: Boolean,
    default: false,
    required: false
  },
  enableMailReadStatus: {
    type: Boolean,
    default: false
  },
  enableMailProcessing: Boolean,
  updateMailReadStatus: {
    type: Function as PropType<(id: string | number, isUnread: boolean) => Promise<void>>,
    default: () => Promise.resolve()
  },
})

const localFilterKeyword = ref('')

const {
  isDark, mailboxSplitSize, mailListView, mailListPreviewLineClamp, indexTab, loading,
  autoRefresh: autoRefreshEnabled, configAutoRefreshInterval, sendMailModel
} = useGlobalState()
const refreshPaused = ref(false)
const autoRefresh = computed({
  get: () => autoRefreshEnabled.value && !refreshPaused.value,
  set: (enabled) => {
    refreshPaused.value = false
    autoRefreshEnabled.value = enabled
  }
})
const autoRefreshInterval = ref(configAutoRefreshInterval.value)
const rawData = ref<MailboxItem[]>([])
const timer = ref<ReturnType<typeof setInterval> | null>(null)

const count = ref(0)
const hasMore = ref<boolean | undefined>(undefined)
const page = ref(1)
const pageSize = ref(20)
const canGoNextPage = computed(() => hasMore.value ?? (count.value > page.value * pageSize.value))

const mailListPreviewLineClampValue = computed(() => {
  const value = Number(mailListPreviewLineClamp.value)
  if (!Number.isFinite(value)) return 0
  return Math.min(5, Math.max(0, Math.round(value)))
})

// Computed property for filtered data (only filter current page)
const data = computed(() => {
  if (!localFilterKeyword.value || localFilterKeyword.value.trim() === '') {
    return rawData.value;
  }
  const keyword = localFilterKeyword.value.toLowerCase();
  return rawData.value.filter(mail => {
    // Search in subject, text, message fields
    const searchFields = [
      mail.subject || '',
      mail.text || '',
      mail.message || ''
    ].map(field => field.toLowerCase());
    return searchFields.some(field => field.includes(keyword));
  });
})

const openMail = (mail: MailboxItem) => {
  curMail.value = mail
  if (mail?.is_unread !== 1 || !props.enableMailReadStatus) return
  mail.is_unread = 0
  void props.updateMailReadStatus(mail.id, false).catch(() => {
    mail.is_unread = 1
  })
}

const toggleCurrentMailUnread = async () => {
  if (!curMail.value || !props.enableMailReadStatus) return
  const mail = curMail.value
  const previousValue = mail.is_unread
  const isUnread = previousValue !== 1
  mail.is_unread = isUnread ? 1 : 0
  try {
    await props.updateMailReadStatus(mail.id, isUnread)
    message.success(t("success"))
  } catch {
    mail.is_unread = previousValue
  }
}

const canGoPrevMail = computed(() => {
  if (!curMail.value) return false
  const curId = curMail.value.id
  const currentIndex = data.value.findIndex(mail => mail.id === curId)
  return currentIndex > 0 || page.value > 1
})

const canGoNextMail = computed(() => {
  if (!curMail.value) return false
  const curId = curMail.value.id
  const currentIndex = data.value.findIndex(mail => mail.id === curId)
  return currentIndex < data.value.length - 1 || canGoNextPage.value
})

const prevMail = async () => {
  if (!canGoPrevMail.value || !curMail.value) return
  const curId = curMail.value.id
  const currentIndex = data.value.findIndex(mail => mail.id === curId)

  if (currentIndex > 0) {
    openMail(data.value[currentIndex - 1])
  } else if (page.value > 1) {
    page.value--
    const refreshed = await refresh()
    if (refreshed && data.value.length > 0) {
      openMail(data.value[data.value.length - 1])
    }
  }
}

const nextMail = async () => {
  if (!canGoNextMail.value || !curMail.value) return
  const curId = curMail.value.id
  const currentIndex = data.value.findIndex(mail => mail.id === curId)

  if (currentIndex < data.value.length - 1) {
    openMail(data.value[currentIndex + 1])
  } else if (canGoNextPage.value) {
    page.value++
    const refreshed = await refresh()
    if (refreshed && data.value.length > 0) {
      openMail(data.value[0])
    }
  }
}

const curMail = ref<MailboxItem | null>(null);
const showMobileDrawer = computed({
  get: () => Boolean(curMail.value),
  set: (show: boolean) => {
    if (!show) curMail.value = null;
  }
});
const mailTranslation = ref<MailTranslationState | null>(null);
watch([() => curMail.value?.id, isMobile], () => { mailTranslation.value = null; });

const multiActionMode = ref(false)
const showMultiActionDownload = ref(false)
const showMultiActionDelete = ref(false)
const multiActionDownloadZip = ref<MultiActionDownloadZip>({})
const multiActionDeleteProgress = ref({ percentage: 0, tip: '0/0' })

const { t } = useScopedI18n('components.MailBox')

const setupAutoRefresh = async (autoRefresh: boolean) => {
  // auto refresh every configAutoRefreshInterval seconds
  autoRefreshInterval.value = configAutoRefreshInterval.value;
  if (autoRefresh) {
    if (timer.value !== null) clearInterval(timer.value);
    timer.value = setInterval(async () => {
      if (loading.value) return;
      autoRefreshInterval.value--;
      if (autoRefreshInterval.value <= 0) {
        autoRefreshInterval.value = configAutoRefreshInterval.value;
        await backFirstPageAndRefresh();
      }
    }, 1000)
  } else {
    if (timer.value !== null) clearInterval(timer.value)
    timer.value = null
  }
}

watch(autoRefresh, async (autoRefresh) => {
  setupAutoRefresh(autoRefresh)
}, { immediate: true })

let loadedPage: PaginationState = { page: page.value, pageSize: pageSize.value }
let requestedPage: PaginationState | null = null
watch([page, pageSize], async ([page, pageSize]) => {
  if (requestedPage?.page === page && requestedPage.pageSize === pageSize) return
  if (loadedPage.page !== page || loadedPage.pageSize !== pageSize) {
    await refresh();
  }
})

const refresh = async () => {
  const pagination: PaginationState = { page: page.value, pageSize: pageSize.value }
  requestedPage = pagination
  try {
    const { results, count: totalCount, hasMore: more } = await props.fetchMailData(
      pagination.pageSize, (pagination.page - 1) * pagination.pageSize
    );
    if (requestedPage !== pagination) return false
    refreshPaused.value = false
    if (typeof more === 'boolean' && !results.length && pagination.page > 1) {
      await backFirstPageAndRefresh()
      return false
    }
    loading.value = true;
    const rows = await Promise.all(results.map(async (item) => {
      item.checked = false;
      return await processItem(item) as MailboxItem;
    }));
    if (requestedPage !== pagination) return false
    rawData.value = rows
    hasMore.value = typeof more === 'boolean' ? more : undefined
    loadedPage = pagination
    if (typeof totalCount === 'number' && (pagination.page === 1 || totalCount > 0)) {
      count.value = totalCount;
    }
    curMail.value = null;
    if (!isMobile.value && !mailListView.value && data.value.length > 0) {
      curMail.value = data.value[0];
    }
    return true
  } catch (error) {
    if (requestedPage !== pagination) return false
    if (props.credential !== undefined && error instanceof Error
      && 'status' in error && error.status === 401 && !('code' in error && error.code)) {
      refreshPaused.value = true
    }
    message.error(getErrorMessage(error));
    console.error(error);
    if (page.value === pagination.page && pageSize.value === pagination.pageSize) {
      page.value = loadedPage.page
      pageSize.value = loadedPage.pageSize
    }
  } finally {
    if (requestedPage === pagination) {
      requestedPage = null
      loading.value = false
    }
  }
};

const backFirstPageAndRefresh = async () => {
  page.value = 1;
  await refresh();
}

const clickRow = (row: MailboxItem) => {
  if (multiActionMode.value) {
    row.checked = !row.checked;
    curMail.value = row;
    return;
  }
  if (mailListView.value && curMail.value?.id === row.id) {
    curMail.value = null;
    return;
  }
  openMail(row);
};


const mailItemClass = (row: MailboxItem) => {
  return curMail.value && row.id == curMail.value.id ? (isDark.value ? 'overlay overlay-dark-backgroud' : 'overlay overlay-light-backgroud') : '';
};

const deleteMail = async () => {
  if (!curMail.value) return;
  try {
    await props.deleteMail(curMail.value.id);
    message.success(t("success"));
    curMail.value = null;
    await refresh();
  } catch (error) {
    message.error(getErrorMessage(error));
  }
};

const replyMail = async () => {
  if (!curMail.value) return;
  Object.assign(sendMailModel.value, buildReplyModel(curMail.value, t('reply')));
  indexTab.value = 'sendmail';
};

const forwardMail = async () => {
  if (!curMail.value) return;
  Object.assign(sendMailModel.value, buildForwardModel(curMail.value, t('forwardMail')));
  indexTab.value = 'sendmail';
};

const { splitSize, splitMin, splitMax, onSplitUpdate } = useMailboxSplit(mailboxSplitSize);

const saveToS3Proxy = async (filename: string, blob: Blob) => {
  if (!curMail.value) return;
  await props.saveToS3(curMail.value.id, filename, blob);
}

const multiActionModeClick = (enableMulti: boolean) => {
  if (enableMulti) {
    data.value.forEach((item) => {
      item.checked = false;
    });
    multiActionMode.value = true;
  } else {
    multiActionMode.value = false;
    data.value.forEach((item) => {
      item.checked = false;
    });
  }
}

const multiActionSelectAll = (checked: boolean) => {
  data.value.forEach((item) => {
    item.checked = checked;
  });
}

const multiActionDeleteMail = async () => {
  const deletedIds = new Set<string | number>()
  try {
    loading.value = true;
    const selectedMails = data.value.filter((item) => item.checked);
    if (selectedMails.length === 0) {
      message.error(t('pleaseSelectMail'));
      return;
    }
    multiActionDeleteProgress.value = {
      percentage: 0,
      tip: `0/${selectedMails.length}`
    };
    for (const [index, mail] of selectedMails.entries()) {
      await props.deleteMail(mail.id);
      deletedIds.add(mail.id)
      multiActionDeleteProgress.value = {
        percentage: Math.floor((index + 1) / selectedMails.length * 100),
        tip: `${index + 1}/${selectedMails.length}`
      };
    }
    showMultiActionDelete.value = true;
    message.success(t("success"));
    await refresh();
  } catch (error) {
    rawData.value = rawData.value.filter(mail => !deletedIds.has(mail.id))
    count.value = Math.max(0, count.value - deletedIds.size)
    if (curMail.value && deletedIds.has(curMail.value.id)) curMail.value = null
    message.error(getErrorMessage(error));
    if (hasMore.value && deletedIds.size > 0) await refresh()
  } finally {
    loading.value = false;
  }
}

const multiActionDownload = async () => {
  try {
    loading.value = true;
    const selectedMails = data.value.filter((item) => item.checked);
    if (selectedMails.length === 0) {
      message.error(t('pleaseSelectMail'));
      return;
    }
    const JSZipModlue = await import('jszip');
    const JSZip = JSZipModlue.default;
    const zip = new JSZip();
    for (const mail of selectedMails) {
      zip.file(`${mail.id}.eml`, mail.raw);
    }
    multiActionDownloadZip.value = {
      url: URL.createObjectURL(await zip.generateAsync({ type: "blob" })),
      filename: `mails-${new Date().toISOString().replace(/:/g, '-')}.zip`
    }
    showMultiActionDownload.value = true;
  } catch (error) {
    message.error(getErrorMessage(error));
  } finally {
    loading.value = false;
  }
}

watch(() => props.credential, () => {
  refreshPaused.value = false
  if (requestedPage) refresh()
}, { flush: 'sync' })

onMounted(async () => {
  await refresh();
});

onBeforeUnmount(() => {
  if (timer.value !== null) clearInterval(timer.value)
  if (requestedPage) {
    requestedPage = null
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div v-if="!isMobile" class="left">
      <div style="margin-bottom: 10px;">
        <n-space v-if="multiActionMode" align="center">
          <n-button @click="multiActionModeClick(false)" tertiary>
            {{ t('cancelMultiAction') }}
          </n-button>
          <n-button @click="multiActionSelectAll(true)" tertiary>
            {{ t('selectAll') }}
          </n-button>
          <n-button @click="multiActionSelectAll(false)" tertiary>
            {{ t('unselectAll') }}
          </n-button>
          <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="multiActionDeleteMail">
            <template #trigger>
              <n-button tertiary type="error">{{ t('delete') }}</n-button>
            </template>
            {{ t('deleteMailTip') }}
          </n-popconfirm>
          <n-button @click="multiActionDownload" tertiary type="info">
            <template #icon>
              <n-icon :component="CloudDownloadRound" />
            </template>
            {{ t('downloadMail') }}
          </n-button>
        </n-space>
        <n-space v-else align="center">
          <n-button @click="multiActionModeClick(true)" type="primary" tertiary>
            {{ t('multiAction') }}
          </n-button>
          <InboxPagination v-if="hasMore !== undefined" v-model:page="page" v-model:page-size="pageSize" :has-more="hasMore" :disabled="loading" />
          <n-pagination v-else v-model:page="page" v-model:page-size="pageSize" :item-count="count" :page-sizes="[20, 50, 100]"
            show-size-picker />
          <n-switch v-model:value="autoRefresh" :round="false">
            <template #checked>
              {{ t('refreshAfter', { msg: autoRefreshInterval }) }}
            </template>
            <template #unchecked>
              {{ t('autoRefresh') }}
            </template>
          </n-switch>
          <n-button @click="backFirstPageAndRefresh" type="primary" tertiary>
            {{ t('refresh') }}
          </n-button>
          <n-input v-if="showFilterInput" v-model:value="localFilterKeyword"
            :placeholder="t('keywordQueryTip')" style="width: 200px; display: flex; align-items: center;"
            clearable />
        </n-space>
      </div>
      <n-split class="left" direction="horizontal" :max="splitMax" :min="splitMin" :resize-trigger-size="8"
        :size="splitSize" :on-update:size="onSplitUpdate" v-if="!mailListView || curMail">
        <template #resize-trigger>
          <div class="split-handle">
            <div class="split-handle__grip" />
          </div>
        </template>
        <template #1>
          <div class="mail-list-scroll mail-list-compact">
            <n-list hoverable clickable>
              <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
                :class="[mailItemClass(row), { 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }]">
                <template #prefix v-if="multiActionMode">
                  <n-checkbox v-model:checked="row.checked" @click.stop />
                </template>
                <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
                  :previewLineClamp="mailListPreviewLineClampValue" />
              </n-list-item>
            </n-list>
          </div>
        </template>
        <template #2>
          <div v-if="curMail" style="margin: 8px;">
            <n-flex justify="space-between" align="center">
              <n-space :wrap="false" align="center">
                <n-button v-if="mailListView" @click="curMail = null" text size="small">
                  <template #icon>
                    <n-icon>
                      <ArrowBackIosNewFilled />
                    </n-icon>
                  </template>
                  {{ t('backToList') }}
                </n-button>
                <n-button @click="prevMail" :disabled="!canGoPrevMail" text size="small">
                  <template #icon>
                    <n-icon>
                      <ArrowBackIosNewFilled />
                    </n-icon>
                  </template>
                  {{ t('prevMail') }}
                </n-button>
              </n-space>
              <n-button @click="nextMail" :disabled="!canGoNextMail" text size="small" icon-placement="right">
                <template #icon>
                  <n-icon>
                    <ArrowForwardIosFilled />
                  </n-icon>
                </template>
                {{ t('nextMail') }}
              </n-button>
            </n-flex>
          </div>
          <n-card :bordered="false" v-if="curMail" class="mail-item" :title="mailTranslation?.subject ?? curMail.subject"
            style="overflow: auto; max-height: 100vh;">
            <MailContentRenderer v-model:translation="mailTranslation" :mail="curMail" :showEMailTo="showEMailTo"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :enableMailProcessing="enableMailProcessing"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail" :onSaveToS3="saveToS3Proxy" />
          </n-card>
          <n-card :bordered="false" embedded class="mail-item" v-else>
            <n-result status="info" :title="page === 1 && !rawData.length ? t('emptyInbox') : t('pleaseSelectMail')">
              <template #icon>
                <n-icon :component="InboxRound" :size="100" />
              </template>
            </n-result>
          </n-card>
        </template>
      </n-split>
      <div v-else class="mail-list-scroll mail-list-compact">
        <n-list hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
            :class="[mailItemClass(row), { 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }]">
            <template #prefix v-if="multiActionMode">
              <n-checkbox v-model:checked="row.checked" @click.stop />
            </template>
            <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
              :previewLineClamp="mailListPreviewLineClampValue" />
          </n-list-item>
        </n-list>
      </div>
    </div>
    <div class="left" v-else>
      <n-space justify="space-between" align="center" :size="[8, 8]">
        <InboxPagination v-if="hasMore !== undefined" v-model:page="page" v-model:page-size="pageSize" :has-more="hasMore" :disabled="loading" compact />
        <n-pagination v-else v-model:page="page" v-model:page-size="pageSize" :item-count="count" simple size="small" />
        <n-switch v-model:value="autoRefresh" size="small" :round="false">
          <template #checked>
            {{ t('refreshAfter', { msg: autoRefreshInterval }) }}
          </template>
          <template #unchecked>
            {{ t('autoRefresh') }}
          </template>
        </n-switch>
        <n-button @click="backFirstPageAndRefresh" tertiary size="small" type="primary">
          {{ t('refresh') }}
        </n-button>
      </n-space>
      <div v-if="showFilterInput" style="padding: 0 10px; margin-top: 8px; margin-bottom: 10px;">
        <n-input v-model:value="localFilterKeyword"
          :placeholder="t('keywordQueryTip')" size="small" clearable />
      </div>
      <div class="mail-list-scroll mail-list-compact">
        <n-list hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
            :class="{ 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }">
            <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
              :previewLineClamp="mailListPreviewLineClampValue" />
          </n-list-item>
        </n-list>
      </div>
      <n-drawer v-model:show="showMobileDrawer" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
        style="height: 80vh;">
        <n-drawer-content :title="mailTranslation?.subject ?? curMail?.subject ?? ''" closable>
          <div v-if="curMail" class="mail-mobile-reader">
            <MailContentRenderer v-model:translation="mailTranslation" :mail="curMail" :showEMailTo="showEMailTo"
              :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
              :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
              :enableMailProcessing="enableMailProcessing"
              :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail"
              :onSaveToS3="saveToS3Proxy" />
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
    <n-modal v-model:show="showMultiActionDownload" preset="dialog" :title="t('downloadMail')">
      <n-tag type="info">
        {{ multiActionDownloadZip.filename }}
      </n-tag>
      <n-button tag="a" target="_blank" tertiary type="info" size="small" :download="multiActionDownloadZip.filename"
        :href="multiActionDownloadZip.url">
        <n-icon :component="CloudDownloadRound" />
        {{ t('downloadMail') + " zip" }}
      </n-button>
    </n-modal>
    <n-modal v-model:show="showMultiActionDelete" preset="dialog" :title="t('delete') + t('success')"
      negative-text="OK">
      <n-space justify="center">
        <n-progress type="circle" status="error" :percentage="multiActionDeleteProgress.percentage">
          <span style="text-align: center">
            {{ multiActionDeleteProgress.tip }}
          </span>
        </n-progress>
      </n-space>
    </n-modal>
  </div>
</template>

<style scoped>
.left {
  text-align: start;
}

.center {
  text-align: center;
}

.overlay {
  width: 100%;
  height: 100%;
  z-index: 1000;
}

.mail-list-compact :deep(.n-list-item.overlay-dark-backgroud) {
  background-color: rgba(255, 255, 255, 0.1);
}

.mail-list-compact :deep(.n-list-item.overlay-light-backgroud) {
  background-color: rgba(0, 0, 0, 0.1);
}

.mail-item {
  height: 100%;
}

:deep(.mail-item .n-card-header__main) {
  overflow-wrap: anywhere;
}

.mail-mobile-reader {
  min-width: 0;
}

.mail-list-scroll {
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 60vh;
  max-height: 100vh;
}

.mail-list-compact :deep(.n-list-item) {
  height: auto;
  padding: 12px 14px;
}

.mail-list-compact :deep(.n-list-item:not(.overlay):hover) {
  background-color: v-bind("isDark ? 'rgba(255, 255, 255, 0.04)' : themeVars.hoverColor");
}

.mail-list-scroll :deep(.n-list-item__main) {
  min-width: 0;
}

pre {
  white-space: pre-wrap;
  word-wrap: break-word;
}

.split-handle {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.split-handle__grip {
  width: 4px;
  height: 32px;
  border-radius: 2px;
  background-color: var(--n-resize-trigger-color);
  transition: background-color 0.2s;
}

.split-handle:hover .split-handle__grip {
  background-color: var(--n-resize-trigger-color-hover);
}
</style>
