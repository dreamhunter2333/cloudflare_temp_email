<script setup lang="ts">
import { watch, onMounted, ref, computed, type PropType } from "vue";
import { useMessage } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'
import { useIsMobile } from '../utils/composables'
import { sanitizeHtml } from '../utils/sanitize-html'
import { utcToLocalDate } from '../utils';
import { useMailboxSplit } from '../utils/mailbox-split'
import { CheckSquare, Code, RefreshCw, Send, Trash2, X } from '@lucide/vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'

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

interface LegacyPersonalization {
  to?: Array<{ email: string }>
}

interface ParsedSentMailPayload {
  version?: string
  to_name?: string
  to_mail?: string
  subject?: string
  is_html?: boolean
  content?: string | Array<{ type?: string; value?: string }>
  personalizations?: LegacyPersonalization[]
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message) {
    return error.message;
  }
  return "error";
}

const message = useMessage()
const isMobile = useIsMobile()

const props = defineProps({
  enableUserDeleteEmail: {
    type: Boolean,
    default: false,
    required: false
  },
  showEMailFrom: {
    type: Boolean,
    default: false
  },
  fetchMailData: {
    type: Function as PropType<(limit: number, offset: number) => Promise<FetchSentMailResult>>,
    default: () => Promise.resolve({ results: [], count: 0 }),
    required: true
  },
  deleteMail: {
    type: Function as PropType<(id: string | number) => Promise<void>>,
    default: () => Promise.resolve(),
    required: false
  },
})

const { isDark, mailboxSplitSize, loading, useUTCDate } = useGlobalState()
const data = ref<SentMailItem[]>([])

const count = ref(0)
const page = ref(1)
const pageSize = ref(20)

const curMail = ref<SentMailItem | null>(null);
const showMobileDrawer = computed({
  get: () => Boolean(curMail.value),
  set: (show: boolean) => {
    if (!show) curMail.value = null;
  }
});
const sanitizedMailContent = computed(() => sanitizeHtml(curMail.value?.content));
const showCode = ref(false)

const multiActionMode = ref(false)
const showMultiActionDelete = ref(false)
const multiActionDeleteProgress = ref({ percentage: 0, tip: '0/0' })

const { t } = useScopedI18n('components.SendBox')

watch([page, pageSize], async ([page, pageSize], [oldPage, oldPageSize]) => {
  if (page !== oldPage || pageSize !== oldPageSize) {
    await refresh();
  }
})

const hasLoaded = ref(false)
const fetchError = ref<string | null>(null)
let refreshSeq = 0

const refresh = async () => {
  const seq = ++refreshSeq
  const currentPage = page.value
  try {
    const { results, count: totalCount } = await props.fetchMailData(
      pageSize.value, (currentPage - 1) * pageSize.value
    );
    if (seq !== refreshSeq) return;
    if (results.length === 0 && currentPage > 1) {
      page.value = currentPage - 1;
      return;
    }
    hasLoaded.value = true;
    fetchError.value = null;
    data.value = results.map((item) => {
      try {
        const parsed = JSON.parse(item.raw) as ParsedSentMailPayload;
        if (parsed.version == "v2") {
          item.to_mail = parsed.to_name ? `${parsed.to_name} <${parsed.to_mail}>` : parsed.to_mail;
          item.subject = parsed.subject;
          item.is_html = parsed.is_html;
          item.content = typeof parsed.content === 'string' ? parsed.content : undefined;
          item.raw = JSON.stringify(parsed, null, 2);
        } else {
          item.to_mail = parsed?.personalizations?.map(
            (p) => p.to?.map((t) => t.email).join(',')
          ).join(';');
          item.subject = parsed.subject;
          const firstContent = Array.isArray(parsed.content) ? parsed.content[0] : undefined;
          item.is_html = (firstContent?.type != 'text/plain');
          item.content = firstContent?.value;
          item.raw = JSON.stringify(parsed, null, 2);
        }
      } catch (error) {
        console.log(error);
      }
      return item;
    });
    if (totalCount > 0 || currentPage === 1) {
      count.value = totalCount;
    }
    if (!isMobile.value && !curMail.value && data.value.length > 0) {
      curMail.value = data.value[0];
    }
  } catch (error) {
    if (seq !== refreshSeq) return;
    const errMsg = getErrorMessage(error);
    fetchError.value = errMsg;
    message.error(errMsg);
    console.error(error);
  }
};

const clickRow = async (row: SentMailItem) => {
  curMail.value = row;
};

const mailItemClass = (row: SentMailItem) => {
  return curMail.value && row.id == curMail.value.id ? (isDark.value ? 'overlay overlay-dark-backgroud' : 'overlay overlay-light-backgroud') : '';
};

const { splitSize, splitMin, splitMax, onSplitUpdate } = useMailboxSplit(mailboxSplitSize);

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

const showMultiActionMode = computed(() => {
  return props.enableUserDeleteEmail;
});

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
      showMultiActionDelete.value = true;
      multiActionDeleteProgress.value = {
        percentage: Math.floor((index + 1) / selectedMails.length * 100),
        tip: `${index + 1}/${selectedMails.length}`
      };
    }
    message.success(t("success"));
    curMail.value = null;
    await refresh();
  } catch (error) {
    message.error(getErrorMessage(error));
  } finally {
    loading.value = false;
    showMultiActionDelete.value = true;
  }
}

onMounted(async () => {
  await refresh();
});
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
        </div>
        <div v-else class="tw:flex tw:flex-wrap tw:items-center tw:gap-2.5">
          <UiButton v-if="showMultiActionMode" size="sm" variant="secondary" @click="multiActionModeClick(true)">
            <CheckSquare class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('multiAction') }}</span>
          </UiButton>
          <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count"
            :page-sizes="[20, 50, 100]" show-size-picker />
          <UiButton size="sm" variant="outline" @click="refresh">
            <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('refresh') }}</span>
          </UiButton>
        </div>
      </div>
      <div
        v-if="!data.length && !curMail"
        class="tw:box-border tw:flex tw:min-h-[45vh] tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-8 tw:text-center tw:shadow-xs"
      >
        <template v-if="fetchError">
          <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-destructive/10 tw:text-destructive">
            <Send class="tw:h-7 tw:w-7" />
          </span>
          <p class="tw:m-0 tw:max-w-md tw:text-sm tw:font-medium tw:text-destructive">
            {{ fetchError }}
          </p>
          <UiButton size="sm" variant="outline" @click="refresh">
            <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('refresh') }}</span>
          </UiButton>
        </template>
        <template v-else-if="hasLoaded">
          <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
            <Send class="tw:h-7 tw:w-7" />
          </span>
          <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">
            {{ count === 0 ? t('emptySent') : t('pleaseSelectMail') }}
          </p>
        </template>
      </div>
      <div v-else class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-xs">
        <n-split direction="horizontal" :max="splitMax" :min="splitMin" :resize-trigger-size="8"
          :size="splitSize" :on-update:size="onSplitUpdate">
          <template #resize-trigger>
            <div class="split-handle">
              <div class="split-handle__grip" />
            </div>
          </template>
          <template #1>
            <div class="sendbox-list-scroll">
              <n-list hoverable clickable>
                <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)"
                  :class="mailItemClass(row)">
                  <template #prefix v-if="multiActionMode">
                    <n-checkbox v-model:checked="row.checked" @click.stop />
                  </template>
                  <div class="tw:min-w-0 tw:w-full tw:space-y-1">
                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:text-xs">
                      <span class="tw:min-w-0 tw:truncate tw:text-muted-foreground">TO: {{ row.to_mail }}</span>
                      <span class="tw:shrink-0 tw:tabular-nums tw:text-muted-foreground">{{ utcToLocalDate(row.created_at, useUTCDate) }}</span>
                    </div>
                    <div class="n-thing-header__title tw:truncate tw:text-sm tw:font-semibold tw:text-foreground">
                      {{ row.subject || '—' }}
                    </div>
                    <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                      <UiBadge variant="default">ID: {{ row.id }}</UiBadge>
                      <UiBadge v-if="showEMailFrom" variant="outline" class="tw:max-w-full tw:truncate">FROM: {{ row.address }}</UiBadge>
                    </div>
                  </div>
                </n-list-item>
              </n-list>
            </div>
          </template>
          <template #2>
            <n-card :bordered="false" v-if="curMail" class="mail-item" :title="curMail.subject"
              style="overflow: auto; max-height: 100vh;">
              <div class="tw:box-border tw:mb-3 tw:rounded-xl tw:border tw:border-border tw:bg-muted/35 tw:px-3.5 tw:py-3 tw:space-y-2">
                <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                  <UiBadge variant="default">ID: {{ curMail.id }}</UiBadge>
                  <UiBadge variant="default" class="tw:tabular-nums">{{ utcToLocalDate(curMail.created_at, useUTCDate) }}</UiBadge>
                  <UiBadge variant="outline" class="tw:max-w-full tw:wrap-anywhere">FROM: {{ curMail.address }}</UiBadge>
                  <UiBadge variant="outline" class="tw:max-w-full tw:wrap-anywhere">TO: {{ curMail.to_mail }}</UiBadge>
                </div>
                <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                  <UiButton size="xs" variant="outline" @click="showCode = !showCode">
                    <Code class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                    <span>{{ t('showCode') }}</span>
                  </UiButton>
                  <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="deleteMail">
                    <template #trigger>
                      <UiButton size="xs" variant="destructive-outline">
                        <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('delete') }}</span>
                      </UiButton>
                    </template>
                    {{ t('deleteMailTip') }}
                  </n-popconfirm>
                </div>
              </div>
              <pre v-if="showCode" class="tw:mt-2 tw:max-w-full tw:overflow-x-auto tw:rounded-lg tw:bg-muted/40 tw:p-3 tw:text-xs tw:font-mono">{{ curMail.raw }}</pre>
              <pre v-else-if="!curMail.is_html" class="tw:mt-2 tw:max-w-full tw:overflow-x-auto">{{ curMail.content }}</pre>
              <div v-else v-html="sanitizedMailContent" class="tw:mt-2 tw:max-w-full tw:overflow-x-auto tw:wrap-anywhere"></div>
            </n-card>
            <div v-else class="mail-item tw:flex tw:min-h-[55vh] tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:p-8 tw:text-center">
              <span class="tw:grid tw:h-14 tw:w-14 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
                <Send class="tw:h-7 tw:w-7" />
              </span>
              <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">
                {{ count === 0 ? t('emptySent') : t('pleaseSelectMail') }}
              </p>
            </div>
          </template>
        </n-split>
      </div>
    </div>
    <div class="left" v-else>
      <div class="tw:box-border tw:mb-2.5 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-2 tw:shadow-2xs">
        <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count" simple size="small" />
        <UiButton size="xs" variant="outline" @click="refresh">
          <RefreshCw class="tw:h-3 tw:w-3 tw:shrink-0" />
          <span>{{ t('refresh') }}</span>
        </UiButton>
      </div>
      <div class="sendbox-list-scroll tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-2xs">
        <div v-if="!loading && page === 1 && !data.length" class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:py-12 tw:px-4 tw:text-center">
          <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
            <Send class="tw:h-6 tw:w-6" />
          </span>
          <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('emptySent') }}</p>
        </div>
        <n-list v-else hoverable clickable>
          <n-list-item v-for="row in data" v-bind:key="row.id" @click="() => clickRow(row)">
            <div class="tw:min-w-0 tw:w-full tw:space-y-1">
              <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:text-xs">
                <span class="tw:min-w-0 tw:truncate tw:text-muted-foreground">TO: {{ row.to_mail }}</span>
                <span class="tw:shrink-0 tw:tabular-nums tw:text-muted-foreground">{{ utcToLocalDate(row.created_at, useUTCDate) }}</span>
              </div>
              <div class="n-thing-header__title tw:truncate tw:text-sm tw:font-semibold tw:text-foreground">
                {{ row.subject || '—' }}
              </div>
              <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                <UiBadge variant="default">ID: {{ row.id }}</UiBadge>
                <UiBadge v-if="showEMailFrom" variant="outline" class="tw:max-w-full tw:truncate">FROM: {{ row.address }}</UiBadge>
              </div>
            </div>
          </n-list-item>
        </n-list>
      </div>
      <n-drawer v-model:show="showMobileDrawer" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
        height="calc(100% - var(--app-header-height))">
        <n-drawer-content :title="curMail ? curMail.subject : ''" closable>
          <div v-if="curMail" class="tw:space-y-3">
            <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-muted/35 tw:px-3.5 tw:py-3 tw:space-y-2">
              <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                <UiBadge variant="default">ID: {{ curMail.id }}</UiBadge>
                <UiBadge variant="default" class="tw:tabular-nums">{{ utcToLocalDate(curMail.created_at, useUTCDate) }}</UiBadge>
                <UiBadge variant="outline" class="tw:max-w-full tw:wrap-anywhere">FROM: {{ curMail.address }}</UiBadge>
                <UiBadge variant="outline" class="tw:max-w-full tw:wrap-anywhere">TO: {{ curMail.to_mail }}</UiBadge>
              </div>
              <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                <UiButton size="xs" variant="outline" @click="showCode = !showCode">
                  <Code class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                  <span>{{ t('showCode') }}</span>
                </UiButton>
                <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="deleteMail">
                  <template #trigger>
                    <UiButton size="xs" variant="destructive-outline">
                      <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                      <span>{{ t('delete') }}</span>
                    </UiButton>
                  </template>
                  {{ t('deleteMailTip') }}
                </n-popconfirm>
              </div>
            </div>
            <pre v-if="showCode" class="tw:max-w-full tw:overflow-x-auto tw:rounded-lg tw:bg-muted/40 tw:p-3 tw:text-xs tw:font-mono">{{ curMail.raw }}</pre>
            <pre v-else-if="!curMail.is_html" class="tw:max-w-full tw:overflow-x-auto">{{ curMail.content }}</pre>
            <div v-else v-html="sanitizedMailContent" class="tw:max-w-full tw:overflow-x-auto tw:wrap-anywhere"></div>
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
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

.sendbox-list-scroll {
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 60vh;
  max-height: 100vh;
}

.sendbox-list-scroll :deep(.n-list-item) {
  padding: 12px 14px;
}

.sendbox-list-scroll :deep(.n-list-item__main) {
  min-width: 0;
}

.sendbox-list-scroll :deep(.n-list-item.overlay-dark-backgroud) {
  background-color: rgba(255, 255, 255, 0.1);
  box-shadow: inset 3px 0 0 var(--brand);
}

.sendbox-list-scroll :deep(.n-list-item.overlay-light-backgroud) {
  background-color: rgba(0, 0, 0, 0.1);
  box-shadow: inset 3px 0 0 var(--brand);
}

html[dir="rtl"] .sendbox-list-scroll :deep(.n-list-item.overlay-dark-backgroud),
html[dir="rtl"] .sendbox-list-scroll :deep(.n-list-item.overlay-light-backgroud) {
  box-shadow: inset -3px 0 0 var(--brand);
}

.mail-item {
  height: 100%;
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
