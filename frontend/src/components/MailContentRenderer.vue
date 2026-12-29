<script setup lang="ts">
import { ref, computed, watch, nextTick, type ComponentPublicInstance, type PropType } from "vue";
import { useThemeVars } from 'naive-ui';
import { useScopedI18n } from '@/i18n/app'
import { CloudDownloadRound, ReplyFilled, ForwardFilled, FullscreenRound, ImageRound, AttachFileRound,
  MarkEmailReadRound, MarkEmailUnreadRound, MoreHorizRound, DeleteOutlineRound, TextSnippetRound, InfoOutlined,
  TranslateRound } from '@vicons/material'
import { Download, Loader2 } from '@lucide/vue'
import ShadowHtmlComponent from "./ShadowHtmlComponent.vue";
import AiExtractInfo from "./AiExtractInfo.vue";
import UiAlert from '@/components/ui/UiAlert.vue';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import { useMailProcessing, type MailTranslationState } from "./mail-ai-processing/useMailProcessing";
import { getDownloadEmlUrl, type MailItem, type ParsedMailAttachment } from '../utils/email-parser';
import { blockRemoteContent } from '../utils/remote-content-policy';
import { utcToLocalDate } from '../utils';
import { useGlobalState } from '../store';

interface RendererMailItem extends MailItem {
  is_unread?: number
  message_id?: string
}

const focusButton = (button: ComponentPublicInstance | null) => {
  if (button?.$el instanceof HTMLElement) {
    button.$el.focus();
  }
};

const { preferShowTextMail, useIframeShowMail, useUTCDate, isDark, autoLoadRemoteImages, settings } = useGlobalState();

const { t } = useScopedI18n('components.MailContentRenderer')
const themeVars = useThemeVars();
const replyColor = computed(() => isDark.value ? themeVars.value.infoColor : themeVars.value.infoColorPressed);
const neutralActionColor = computed(() =>
  `color-mix(in srgb, ${themeVars.value.textColor2} 50%, ${themeVars.value.textColor3})`);
const deleteColor = computed(() => isDark.value
  ? `color-mix(in srgb, ${themeVars.value.errorColor} 65%, ${themeVars.value.textColor1})`
  : themeVars.value.errorColorPressed);

const props = defineProps({
  mail: {
    type: Object as PropType<RendererMailItem>,
    required: true
  },
  showEMailTo: {
    type: Boolean,
    default: true
  },
  enableUserDeleteEmail: {
    type: Boolean,
    default: false
  },
  showReply: {
    type: Boolean,
    default: false
  },
  showSaveS3: {
    type: Boolean,
    default: false
  },
  enableMailReadStatus: {
    type: Boolean,
    default: false
  },
  enableMailProcessing: Boolean,
  // 回调函数 props
  onDelete: {
    type: Function as PropType<() => void | Promise<void>>,
    default: () => { }
  },
  onReply: {
    type: Function as PropType<() => void | Promise<void>>,
    default: () => { }
  },
  onForward: {
    type: Function as PropType<() => void | Promise<void>>,
    default: () => { }
  },
  onSaveToS3: {
    type: Function as PropType<(filename: string, blob: Blob) => void | Promise<void>>,
    default: () => { }
  },
  onUpdateMailReadStatus: {
    type: Function as PropType<() => void | Promise<void>>,
    default: () => { }
  }
});

const textMode = ref(preferShowTextMail.value);
const showTextMail = computed(() => {
  if (props.mail.bodyFormat === 'text') return true;
  if (props.mail.bodyFormat === 'html') return false;
  return textMode.value;
});
const showAttachments = ref(false);
const curAttachments = ref<ParsedMailAttachment[]>([]);
const attachmentLoding = ref(false);
const readStatusUpdating = ref(false);
const showFullscreen = ref(false);
const showMoreActions = ref(false);
const showMailDetails = ref(false);
const moreActionsButton = ref<ComponentPublicInstance | null>(null);
const downloadMailButton = ref<ComponentPublicInstance | null>(null);
const summarizeButton = ref<ComponentPublicInstance | null>(null);
const translation = defineModel<MailTranslationState | null>('translation', { default: null });
const canProcessMail = computed(() => props.enableMailProcessing && props.mail?.address === settings.value.address);
const translated = computed(() => canProcessMail.value && translation.value?.mailId === props.mail?.id
  ? translation.value : null);
const { t: aiT, pending, summary, error: processingError, processMail } = useMailProcessing(
  () => canProcessMail.value ? props.mail : null, translation, showTextMail
);

const closeSummary = () => {
  summary.value = null;
  focusButton(summarizeButton.value);
};

watch(showMoreActions, async (show) => {
  if (!show) return;
  await nextTick();
  if (showMoreActions.value) focusButton(downloadMailButton.value);
});

// Per-mail consent, deliberately independent of the global setting: it only
// ever turns true when the user clicks "load images" for this specific mail,
// and resets when a different mail is shown.
const showRemoteImages = ref(false);
watch(() => props.mail.id, () => {
  showRemoteImages.value = false;
  showMoreActions.value = false;
  showMailDetails.value = false;
});

const allowRemoteImages = computed(() => autoLoadRemoteImages.value || showRemoteImages.value);

const mailHtml = computed(() => translated.value?.html ?? props.mail.message ?? '');
const mailMetadata = computed(() => typeof props.mail.metadata === 'string' ? props.mail.metadata : undefined);
const sanitizedMail = computed(() => blockRemoteContent(mailHtml.value, {
  allowRemoteImages: allowRemoteImages.value,
  preserveDirection: true,
}));
const iframeMailHtml = computed(() => {
  if (allowRemoteImages.value && translated.value?.html === undefined) return mailHtml.value;
  const { html, direction } = sanitizedMail.value;
  return direction ? `<body dir="${direction}">${html}</body>` : html;
});
const showTranslatedText = computed(() => translated.value?.text !== undefined);

const handleLoadRemoteImages = () => {
  showRemoteImages.value = true;
};

const handleDelete = () => {
  props.onDelete();
};

const handleViewAttachments = () => {
  curAttachments.value = props.mail.attachments ?? [];
  showAttachments.value = true;
};

const handleReply = () => {
  props.onReply();
};

const handleForward = () => {
  props.onForward();
};

const closeMoreActions = () => {
  showMoreActions.value = false;
  focusButton(moreActionsButton.value);
};

const toggleTextMail = () => {
  textMode.value = !textMode.value;
  closeMoreActions();
};

const openFullscreen = () => {
  showFullscreen.value = true;
  closeMoreActions();
};

const openMailDetails = () => {
  showMailDetails.value = true;
  closeMoreActions();
};

const handleUpdateMailReadStatus = async () => {
  readStatusUpdating.value = true;
  closeMoreActions();
  try {
    await props.onUpdateMailReadStatus();
  } finally {
    readStatusUpdating.value = false;
  }
};


const handleSaveToS3 = async (filename: string, blob: Blob) => {
  attachmentLoding.value = true;
  try {
    await props.onSaveToS3(filename, blob);
  } finally {
    attachmentLoding.value = false;
  }
};

</script>

<template>
  <div class="mail-content-renderer tw:flex tw:flex-col tw:gap-3 tw:min-w-0">
    <div class="mail-details tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-muted/35 tw:px-3.5 tw:py-3">
      <div class="mail-address">
        <span class="mail-address-label tw:text-muted-foreground tw:font-medium">{{ t('from') }}</span>
        <span class="tw:text-foreground tw:wrap-anywhere">{{ mail.source }}</span>
      </div>
      <div v-if="showEMailTo" class="mail-address tw:mt-1">
        <span class="mail-address-label tw:text-muted-foreground tw:font-medium">{{ t('to') }}</span>
        <span class="tw:text-foreground tw:wrap-anywhere">{{ mail.address }}</span>
      </div>
      <div class="mail-details-footer tw:text-muted-foreground tw:tabular-nums">
        <span>{{ utcToLocalDate(mail.created_at, useUTCDate) }}</span>
      </div>
    </div>
    <div class="mail-actions tw:flex tw:flex-wrap tw:items-center tw:gap-1 tw:pb-2 tw:border-b tw:border-border">
      <template v-if="canProcessMail">
        <n-button ref="summarizeButton" size="small" quaternary :loading="pending === 'summarize'"
          :aria-disabled="!!pending" @click="processMail('summarize')">
          <template #icon>
            <n-icon aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 4c1.1 5.2 2.8 6.9 8 8-5.2 1.1-6.9 2.8-8 8-1.1-5.2-2.8-6.9-8-8 5.2-1.1 6.9-2.8 8-8Zm9.5-2c.5 2.3 1.2 3 3.5 3.5-2.3.5-3 1.2-3.5 3.5-.5-2.3-1.2-3-3.5-3.5 2.3-.5 3-1.2 3.5-3.5Z" />
              </svg>
            </n-icon>
          </template>
          {{ aiT('summarize') }}
        </n-button>
        <n-button size="small" quaternary :loading="pending === 'translate'" :aria-disabled="!!pending && !translated"
          @click="processMail('translate')">
          <template #icon><n-icon :component="TranslateRound" aria-hidden="true" /></template>
          {{ aiT(translated ? 'showOriginal' : 'translate') }}
        </n-button>
      </template>
      <n-button v-if="showReply" size="small" quaternary type="info" :color="replyColor" @click="handleReply">
        <template #icon><n-icon :component="ReplyFilled" /></template>
        {{ t('reply') }}
      </n-button>
      <n-button v-if="showReply" size="small" quaternary :color="neutralActionColor" @click="handleForward">
        <template #icon><n-icon :component="ForwardFilled" /></template>
        {{ t('forward') }}
      </n-button>
      <n-button v-if="mail.attachments?.length" size="small" quaternary :color="neutralActionColor"
        :title="t('attachments')" :aria-label="t('attachments')" @click="handleViewAttachments">
        <template #icon><n-icon :component="AttachFileRound" /></template>
        <n-space align="center" :size="4">
          <span>{{ t('attachments') }}</span>
          <n-badge :value="mail.attachments.length" :color="themeVars.tagColor" />
        </n-space>
      </n-button>
      <div class="mail-secondary-actions">
        <n-space align="center" :wrap="false" :size="4">
          <n-popover v-model:show="showMoreActions" trigger="click" placement="bottom-end" :show-arrow="false">
            <template #trigger>
              <n-button ref="moreActionsButton" size="small" quaternary :color="neutralActionColor" :title="t('moreActions')" :aria-label="t('moreActions')"
                :aria-expanded="showMoreActions" @keydown.esc.stop.prevent="closeMoreActions">
                <template #icon><n-icon :component="MoreHorizRound" /></template>
                {{ t('more') }}
              </n-button>
            </template>
            <div class="mail-more-actions" @keydown.esc.stop.prevent="closeMoreActions">
              <n-button ref="downloadMailButton" tag="a" target="_blank" block quaternary size="small" :download="mail.id + '.eml'"
                :href="getDownloadEmlUrl(mail.raw)" @click="closeMoreActions">
                <template #icon><n-icon :component="CloudDownloadRound" /></template>
                {{ t('downloadMail') }}
              </n-button>
              <n-button v-if="enableMailReadStatus" block quaternary size="small" :loading="readStatusUpdating"
                @click="handleUpdateMailReadStatus">
                <template #icon>
                  <n-icon :component="mail.is_unread === 1 ? MarkEmailReadRound : MarkEmailUnreadRound" />
                </template>
                {{ mail.is_unread === 1 ? t('markAsRead') : t('markAsUnread') }}
              </n-button>
              <n-button v-if="mail.bodyFormat === 'both'" block quaternary size="small" @click="toggleTextMail">
                <template #icon><n-icon :component="TextSnippetRound" /></template>
                {{ showTextMail ? t('showHtmlMail') : t('showTextMail') }}
              </n-button>
              <n-button block quaternary size="small" @click="openFullscreen">
                <template #icon><n-icon :component="FullscreenRound" /></template>
                {{ t('fullscreen') }}
              </n-button>
              <n-button block quaternary size="small" @click="openMailDetails">
                <template #icon><n-icon :component="InfoOutlined" /></template>
                {{ t('mailDetails') }}
              </n-button>
            </div>
          </n-popover>
          <n-popconfirm v-if="enableUserDeleteEmail" @positive-click="handleDelete">
            <template #trigger>
              <n-button size="small" quaternary type="error" :color="deleteColor" :title="t('delete')" :aria-label="t('delete')">
                <template #icon><n-icon :component="DeleteOutlineRound" /></template>
                {{ t('delete') }}
              </n-button>
            </template>
            {{ t('deleteMailTip') }}
          </n-popconfirm>
        </n-space>
      </div>
    </div>

    <!-- 外部资源阻断提示 -->
    <UiAlert v-if="!allowRemoteImages && sanitizedMail.blocked" variant="warning" class="remote-images-banner">
      <div class="tw:flex tw:w-full tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
        <span>{{ t('remoteImagesBlocked', { count: sanitizedMail.blocked }) }}</span>
        <UiButton size="xs" variant="outline" @click="handleLoadRemoteImages">
          <n-icon :component="ImageRound" class="tw:h-3.5 tw:w-3.5" />
          <span>{{ t('loadRemoteImages') }}</span>
        </UiButton>
      </div>
    </UiAlert>

    <!-- AI 提取信息 -->
    <AiExtractInfo :metadata="mailMetadata" />

    <!-- 邮件内容 -->
    <div class="mail-content" :class="{ 'dark-mode': isDark }" :lang="translated?.language">
      <div v-if="canProcessMail" role="status" class="mail-processing-status tw:space-y-2.5">
        <UiAlert v-if="processingError" variant="destructive">{{ processingError }}</UiAlert>
        <UiAlert v-if="summary" variant="info" closable @close="closeSummary">
          <div class="tw:mb-1 tw:font-semibold tw:text-foreground">{{ aiT('summary') }}</div>
          <div class="mail-processing-summary" :lang="summary.language">{{ summary.text }}</div>
        </UiAlert>
      </div>
      <pre v-if="showTranslatedText && translated" class="mail-text mail-translation" :lang="translated.language">{{ translated.text }}</pre>
      <pre v-else-if="showTextMail" class="mail-text">{{ mail.text }}</pre>
      <iframe v-else-if="useIframeShowMail" :srcdoc="iframeMailHtml" class="mail-iframe" sandbox="allow-same-origin allow-popups">
      </iframe>
      <ShadowHtmlComponent v-else :key="mail.id" :htmlContent="sanitizedMail.html" :direction="sanitizedMail.direction"
        :isDark="isDark" class="mail-html" />
    </div>
  </div>

  <UiDialog v-model:show="showMailDetails" title="Mail details" class="mail-details-modal tw:max-w-[480px]">
    <dl class="tw:m-0 tw:divide-y tw:divide-border tw:text-sm tw:text-start">
      <div v-if="mail.subject" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">Subject</dt>
        <dd class="tw:m-0 tw:text-foreground tw:wrap-anywhere">{{ mail.subject }}</dd>
      </div>
      <div class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">From</dt>
        <dd class="tw:m-0 tw:text-foreground tw:wrap-anywhere">{{ mail.source }}</dd>
      </div>
      <div v-if="mail.originalSource && mail.originalSource !== mail.source" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">SMTP envelope sender</dt>
        <dd class="tw:m-0 tw:text-foreground tw:wrap-anywhere">{{ mail.originalSource }}</dd>
      </div>
      <div v-if="showEMailTo" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">To</dt>
        <dd class="tw:m-0 tw:text-foreground tw:wrap-anywhere">{{ mail.address }}</dd>
      </div>
      <div class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">Received at</dt>
        <dd class="tw:m-0 tw:text-foreground tw:tabular-nums tw:wrap-anywhere">{{ utcToLocalDate(mail.created_at, useUTCDate) }}</dd>
      </div>
      <div v-if="enableMailReadStatus && (mail.is_unread === 0 || mail.is_unread === 1)" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">Status</dt>
        <dd class="tw:m-0 tw:text-foreground">{{ mail.is_unread === 1 ? 'Unread' : 'Read' }}</dd>
      </div>
      <div v-if="mail.attachments?.length" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">Attachments ({{ mail.attachments.length }})</dt>
        <dd class="tw:m-0 tw:flex tw:flex-col tw:gap-1 tw:text-foreground tw:wrap-anywhere">
          <span v-for="attachment in mail.attachments" :key="attachment.id">
            {{ attachment.filename || '—' }} · {{ attachment.size }}
          </span>
        </dd>
      </div>
      <div v-if="mail.message_id" class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">Message-ID</dt>
        <dd class="tw:m-0 tw:font-mono tw:text-xs tw:text-foreground tw:wrap-anywhere">{{ mail.message_id }}</dd>
      </div>
      <div class="tw:grid tw:grid-cols-[120px_minmax(0,1fr)] tw:gap-3 tw:py-2.5">
        <dt class="tw:text-xs tw:font-medium tw:text-muted-foreground">ID</dt>
        <dd class="tw:m-0 tw:font-mono tw:text-xs tw:text-foreground tw:wrap-anywhere">{{ mail.id }}</dd>
      </div>
    </dl>
  </UiDialog>

  <n-drawer v-model:show="showFullscreen" width="100%" placement="bottom" :trap-focus="false" :block-scroll="false"
    style="height: 100vh;">
    <n-drawer-content :title="translated?.subject ?? mail.subject" closable>
      <div class="fullscreen-mail-content" :class="{ 'dark-mode': isDark }" :lang="translated?.language">
        <pre v-if="showTranslatedText && translated" class="mail-text mail-translation" :lang="translated.language">{{ translated.text }}</pre>
        <pre v-else-if="showTextMail" class="mail-text">{{ mail.text }}</pre>
        <iframe v-else-if="useIframeShowMail" :srcdoc="iframeMailHtml" class="mail-iframe" sandbox="allow-same-origin allow-popups">
        </iframe>
        <ShadowHtmlComponent v-else :key="mail.id" :htmlContent="sanitizedMail.html" :direction="sanitizedMail.direction"
          :isDark="isDark" class="mail-html" />
      </div>
    </n-drawer-content>
  </n-drawer>

  <!-- 附件模态框 -->
  <UiDialog v-model:show="showAttachments" :title="t('attachments')" class="tw:max-w-[480px]">
    <div class="tw:relative tw:space-y-2.5" :class="{ 'tw:min-h-12': attachmentLoding }">
      <div
        v-if="attachmentLoding"
        class="tw:absolute tw:inset-0 tw:z-10 tw:grid tw:place-items-center tw:rounded-lg tw:bg-background/70 tw:backdrop-blur-[1px]"
      >
        <Loader2 class="tw:h-5 tw:w-5 tw:animate-spin tw:text-brand" />
      </div>
      <div
        v-for="row in curAttachments"
        :key="row.id"
        class="tw:box-border tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-muted/30 tw:px-3.5 tw:py-3"
      >
        <div class="tw:min-w-0 tw:flex-1 tw:text-start">
          <div class="tw:text-sm tw:font-medium tw:text-foreground tw:wrap-anywhere">{{ row.filename }}</div>
          <div class="tw:mt-1.5 tw:flex tw:flex-wrap tw:items-center tw:gap-2">
            <UiBadge variant="default">Size: {{ row.size }}</UiBadge>
            <UiButton v-if="showSaveS3" size="xs" variant="outline" @click="handleSaveToS3(row.filename, row.blob)">
              {{ t('saveToS3') }}
            </UiButton>
          </div>
        </div>
        <UiButton as="a" target="_blank" rel="noopener noreferrer" variant="secondary" size="icon-sm"
          :download="row.filename" :href="row.url" :aria-label="row.filename" class="tw:shrink-0 tw:no-underline">
          <Download class="tw:h-4 tw:w-4" />
        </UiButton>
      </div>
    </div>
  </UiDialog>
</template>

<style scoped>
.mail-content-renderer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.mail-details {
  font-size: 13px;
  line-height: 20px;
}

.mail-address {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 8px;
  overflow-wrap: anywhere;
}

.mail-address-label {
  font-size: 11px;
}

.mail-details-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-top: 6px;
  font-size: 12px;
}

.mail-secondary-actions {
  margin-inline-start: auto;
}

.mail-actions :deep(.n-badge-sup) {
  color: v-bind('themeVars.textColor2');
}

.mail-more-actions {
  width: 200px;
  max-width: calc(100vw - 48px);
}

.mail-more-actions :deep(.n-button) {
  justify-content: flex-start;
  height: auto;
  min-height: 32px;
  padding: 6px 8px;
}

.mail-more-actions :deep(.n-button__content) {
  white-space: normal;
  text-align: start;
}

/* Let the banner's inner space fill the alert so the button sits on the right. */
.remote-images-banner :deep(.n-space) {
  width: 100%;
}

.mail-content {
  margin-top: 10px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
}

.mail-processing-status :deep(.n-alert) {
  margin-bottom: 10px;
}

.mail-processing-summary {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.mail-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

.dark-mode .mail-text {
  color: #e0e0e0;
}

.mail-iframe {
  width: 100%;
  height: 100%;
  border: none;
  min-height: 400px;
}

.dark-mode .mail-iframe {
  background-color: #fff;
}

.mail-html {
  width: 100%;
  height: 100%;
}

.center {
  text-align: center;
}

.fullscreen-mail-content {
  height: calc(100vh - 120px);
  overflow: auto;
}

.fullscreen-mail-content .mail-iframe {
  min-height: calc(100vh - 120px);
}
</style>
