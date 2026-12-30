<script setup lang="ts">
import { watch, onMounted, ref, onBeforeUnmount, computed, type PropType } from "vue";
import { useMessage, useThemeVars } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { UnauthorizedError } from '../api'
import { CheckSquare, ChevronLeft, ChevronRight, Download, Inbox, RefreshCw, Search, Trash2, X } from '@lucide/vue'
import { useIsMobile } from '../utils/composables'
import { processItem, type MailItem } from '../utils/email-parser'
import { buildReplyModel, buildForwardModel } from '../utils/mail-actions'
import { useMailboxSplit } from '../utils/mailbox-split'
import MailContentRenderer from "./MailContentRenderer.vue";
import MailSummary from "./MailSummary.vue";
import InboxPagination from "./InboxPagination.vue";
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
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
const hasLoaded = ref(false)
const fetchError = ref<string | null>(null)

const {
  isDark, mailboxSplitSize, mailListView, mailListPreviewLineClamp, indexTab, loading,
  autoRefresh, configAutoRefreshInterval, sendMailModel
} = useGlobalState()
const refreshPaused = ref(false)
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
const { t: uiT } = useScopedI18n('components.ui')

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

const autoRefreshLabel = computed(() => refreshPaused.value
  ? `⏸ ${t('autoRefresh')}`
  : t('refreshAfter', { msg: autoRefreshInterval.value }))

watch(() => autoRefresh.value && !refreshPaused.value, setupAutoRefresh, { immediate: true })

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
    hasLoaded.value = true
    fetchError.value = null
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
    if (error instanceof UnauthorizedError) refreshPaused.value = true
    const errMsg = getErrorMessage(error)
    fetchError.value = errMsg
    message.error(errMsg);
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
      <div class="tw:box-border tw:mb-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2 tw:shadow-2xs">
        <div v-if="multiActionMode" class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <UiButton size="sm" variant="outline" @click="multiActionModeClick(false)">
            <X class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('cancelMultiAction') }}</span>
          </UiButton>
          <UiButton size="sm" variant="secondary" @click="multiActionSelectAll(true)">
            {{ t('selectAll') }}
          </UiButton>
          <UiButton size="sm" variant="secondary" @click="multiActionSelectAll(false)">
            {{ t('unselectAll') }}
          </UiButton>
          <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="multiActionDeleteMail">
            <template #trigger>
              <UiButton size="sm" variant="destructive-outline">
                <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('delete') }}</span>
              </UiButton>
            </template>
            {{ t('deleteMailTip') }}
          </n-popconfirm>
          <UiButton size="sm" variant="outline" @click="multiActionDownload">
            <Download class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('downloadMail') }}</span>
          </UiButton>
        </div>
        <div v-else class="tw:flex tw:flex-wrap tw:items-center tw:gap-2.5">
          <UiButton size="sm" variant="secondary" @click="multiActionModeClick(true)">
            <CheckSquare class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('multiAction') }}</span>
          </UiButton>
          <InboxPagination v-if="hasMore !== undefined" v-model:page="page" v-model:page-size="pageSize" :has-more="hasMore" :disabled="loading" />
          <n-pagination v-else v-model:page="page" v-model:page-size="pageSize" :item-count="count" :page-sizes="[20, 50, 100]"
            show-size-picker />
          <UiButton size="sm" variant="outline" @click="backFirstPageAndRefresh">
            <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('refresh') }}</span>
          </UiButton>
          <UiSwitch v-model="autoRefresh">
            {{ autoRefresh ? autoRefreshLabel : t('autoRefresh') }}
          </UiSwitch>
          <UiInput
            v-if="showFilterInput"
            v-model="localFilterKeyword"
            size="sm"
            clearable
            :placeholder="t('keywordQueryTip')"
            class="tw:ms-auto tw:min-w-32 tw:max-w-56 tw:flex-1"
          >
            <template #prefix>
              <Search class="tw:h-3.5 tw:w-3.5" />
            </template>
          </UiInput>
        </div>
      </div>
      <div
        v-if="!data.length && !curMail"
        class="tw:box-border tw:flex tw:min-h-[45vh] tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-8 tw:text-center tw:shadow-xs"
      >
        <template v-if="fetchError && rawData.length === 0">
          <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-destructive/10 tw:text-destructive">
            <Inbox class="tw:h-7 tw:w-7" />
          </span>
          <p class="tw:m-0 tw:max-w-md tw:text-sm tw:font-medium tw:text-destructive">
            {{ fetchError }}
          </p>
          <UiButton size="sm" variant="outline" @click="refresh">
            <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('refresh') }}</span>
          </UiButton>
        </template>
        <template v-else-if="rawData.length > 0 && localFilterKeyword.trim()">
          <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
            <Search class="tw:h-7 tw:w-7" />
          </span>
          <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">
            {{ t('keywordQueryTip') }} (0 / {{ rawData.length }})
          </p>
          <UiButton size="sm" variant="outline" @click="localFilterKeyword = ''">
            <X class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ uiT('clear') }}</span>
          </UiButton>
        </template>
        <template v-else-if="hasLoaded">
          <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
            <Inbox class="tw:h-7 tw:w-7" />
          </span>
          <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">
            {{ t('emptyInbox') }}
          </p>
        </template>
      </div>
      <div v-else-if="!mailListView || curMail" class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-xs">
        <n-split class="left" direction="horizontal" :max="splitMax" :min="splitMin" :resize-trigger-size="8"
          :size="splitSize" :on-update:size="onSplitUpdate">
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
            <div v-if="curMail" class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-1.5 tw:border-b tw:border-border tw:bg-muted/30 tw:px-3 tw:py-1.5">
              <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1">
                <UiButton v-if="mailListView" variant="ghost" size="xs" @click="curMail = null">
                  <ChevronLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
                  <span>{{ t('backToList') }}</span>
                </UiButton>
                <UiButton variant="ghost" size="xs" :disabled="!canGoPrevMail" @click="prevMail">
                  <ChevronLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
                  <span>{{ t('prevMail') }}</span>
                </UiButton>
              </div>
              <UiButton variant="ghost" size="xs" :disabled="!canGoNextMail" class="tw:ms-auto" @click="nextMail">
                <span>{{ t('nextMail') }}</span>
                <ChevronRight class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
              </UiButton>
            </div>
            <n-card :bordered="false" v-if="curMail" class="mail-item" :title="mailTranslation?.subject ?? curMail.subject"
              style="overflow: auto; max-height: 100vh;">
              <MailContentRenderer v-model:translation="mailTranslation" :mail="curMail" :showEMailTo="showEMailTo"
                :enableUserDeleteEmail="enableUserDeleteEmail" :showReply="showReply" :showSaveS3="showSaveS3"
                :enableMailReadStatus="enableMailReadStatus" :onUpdateMailReadStatus="toggleCurrentMailUnread"
                :enableMailProcessing="enableMailProcessing"
                :onDelete="deleteMail" :onReply="replyMail" :onForward="forwardMail" :onSaveToS3="saveToS3Proxy" />
            </n-card>
            <div v-else class="mail-item tw:flex tw:min-h-[55vh] tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:p-8 tw:text-center">
              <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
                <Inbox class="tw:h-7 tw:w-7" />
              </span>
              <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">
                {{ page === 1 && !rawData.length ? t('emptyInbox') : t('pleaseSelectMail') }}
              </p>
            </div>
          </template>
        </n-split>
      </div>
      <div v-else class="mail-list-scroll mail-list-compact tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-xs">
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
      <div class="tw:box-border tw:mb-2.5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2 tw:shadow-2xs">
        <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
          <InboxPagination v-if="hasMore !== undefined" v-model:page="page" v-model:page-size="pageSize" :has-more="hasMore" :disabled="loading" compact />
          <n-pagination v-else v-model:page="page" v-model:page-size="pageSize" :item-count="count" simple size="small" />
          <div class="tw:flex tw:min-w-0 tw:max-w-full tw:flex-wrap tw:items-center tw:gap-1.5">
            <UiSwitch v-model="autoRefresh" size="sm">
              {{ autoRefresh ? autoRefreshLabel : t('autoRefresh') }}
            </UiSwitch>
            <UiButton size="xs" variant="outline" @click="backFirstPageAndRefresh">
              <RefreshCw class="tw:h-3 tw:w-3 tw:shrink-0" />
              <span>{{ t('refresh') }}</span>
            </UiButton>
          </div>
        </div>
        <div v-if="showFilterInput" class="tw:mt-2">
          <UiInput
            v-model="localFilterKeyword"
            size="sm"
            clearable
            :placeholder="t('keywordQueryTip')"
          >
            <template #prefix>
              <Search class="tw:h-3.5 tw:w-3.5" />
            </template>
          </UiInput>
        </div>
      </div>
      <div class="mail-list-scroll mail-list-compact tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-2xs">
        <div v-if="!loading && page === 1 && !rawData.length" class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:py-12 tw:px-4 tw:text-center">
          <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
            <Inbox class="tw:h-6 tw:w-6" />
          </span>
          <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('emptyInbox') }}</p>
        </div>
        <n-list v-else hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
            :class="{ 'mail-list-unread': enableMailReadStatus && row.is_unread === 1 }">
            <MailSummary :mail="row" :showEMailTo="showEMailTo" :enableMailReadStatus="enableMailReadStatus"
              :previewLineClamp="mailListPreviewLineClampValue" />
          </n-list-item>
        </n-list>
      </div>
      <n-drawer v-model:show="showMobileDrawer" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
        height="calc(100% - var(--app-header-height))">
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
    <UiDialog v-model:show="showMultiActionDownload" :title="t('downloadMail')" class="tw:max-w-[440px]">
      <div class="tw:flex tw:flex-col tw:items-start tw:gap-3">
        <UiBadge variant="default" class="tw:max-w-full tw:truncate">
          {{ multiActionDownloadZip.filename }}
        </UiBadge>
        <UiButton as="a" target="_blank" rel="noopener noreferrer" variant="brand" size="md" block
          :download="multiActionDownloadZip.filename" :href="multiActionDownloadZip.url" class="tw:no-underline">
          <Download class="tw:h-4 tw:w-4 tw:shrink-0" />
          <span>{{ t('downloadMail') + " zip" }}</span>
        </UiButton>
      </div>
    </UiDialog>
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
  box-shadow: inset 3px 0 0 var(--brand);
}

.mail-list-compact :deep(.n-list-item.overlay-light-backgroud) {
  background-color: rgba(0, 0, 0, 0.1);
  box-shadow: inset 3px 0 0 var(--brand);
}

html[dir="rtl"] .mail-list-compact :deep(.n-list-item.overlay-dark-backgroud),
html[dir="rtl"] .mail-list-compact :deep(.n-list-item.overlay-light-backgroud) {
  box-shadow: inset -3px 0 0 var(--brand);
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
