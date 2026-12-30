<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import type { IDomEditor } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { useScopedI18n } from '@/i18n/app'
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useSessionStorage } from '@vueuse/core'
import { Eye, Pencil, Send } from '@lucide/vue'
import { api } from '../../api'
import MailTemplates from '../../components/MailTemplates.vue'
import ShadowHtmlComponent from '../../components/ShadowHtmlComponent.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiRadio from '@/components/ui/UiRadio.vue'
import { useGlobalState } from '../../store'
import { getErrorMessage } from '../../utils'
import { blockRemoteContent } from '../../utils/remote-content-policy'
import { sanitizeHtml } from '../../utils/sanitize-html'

const message = useMessage()
const isPreview = ref(false)
const editorRef = shallowRef<IDomEditor | undefined>()
const sending = ref(false)
const { autoLoadRemoteImages, isDark } = useGlobalState()

const sendMailModel = useSessionStorage('sendMailByAdminModel', {
    fromName: "",
    fromMail: "",
    toName: "",
    toMail: "",
    subject: "",
    contentType: 'text',
    content: "",
});

const { t } = useScopedI18n('views.admin.SendMail')

const contentTypes = computed(() => [
    { label: t('text'), value: 'text' },
    { label: t('html'), value: 'html' },
    { label: t('rich text'), value: 'rich' },
])

const previewContent = computed(() => {
    const content = `${sendMailModel.value.content ?? ''}`
    return autoLoadRemoteImages.value
        ? sanitizeHtml(content)
        : blockRemoteContent(content).html
})

const normalizeSendMailText = (content: string): string => {
    return content
        .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
}

const hasSendMailContent = (content: string, contentType: string): boolean => {
    if (typeof content !== 'string' || !content) {
        return false
    }

    if (contentType === 'text') {
        return normalizeSendMailText(content).length > 0
    }

    const container = document.createElement('div')
    container.innerHTML = content
    container.querySelectorAll('script, style, noscript, template').forEach((node) => node.remove())

    const plainContent = normalizeSendMailText(container.textContent ?? '')
    if (plainContent.length > 0) {
        return true
    }

    return Boolean(container.querySelector('img, audio, video, iframe, svg, canvas, table'))
}

const send = async () => {
    if (sending.value) {
        return
    }

    const fromMail = `${sendMailModel.value.fromMail ?? ''}`.trim()
    const toMail = `${sendMailModel.value.toMail ?? ''}`.trim()
    const subject = `${sendMailModel.value.subject ?? ''}`.trim()
    const content = `${sendMailModel.value.content ?? ''}`

    if (!fromMail) {
        message.error(t('fromMailEmpty'))
        return
    }
    if (!subject) {
        message.error(t('subjectEmpty'))
        return
    }
    if (!toMail) {
        message.error(t('toMailEmpty'))
        return
    }
    if (!hasSendMailContent(content, sendMailModel.value.contentType)) {
        message.error(t('contentEmpty'))
        return
    }

    const payload = {
        from_name: sendMailModel.value.fromName,
        from_mail: fromMail,
        to_name: sendMailModel.value.toName,
        to_mail: toMail,
        subject,
        is_html: sendMailModel.value.contentType != 'text',
        content,
    }

    sending.value = true
    try {
        await api.fetch(`/admin/send_mail`,
            {
                method: 'POST',
                body: JSON.stringify(payload)
            })
        sendMailModel.value = {
            fromName: "",
            fromMail: "",
            toName: "",
            toMail: "",
            subject: "",
            contentType: 'text',
            content: "",
        }
        isPreview.value = false
        message.success(t("successSend"));
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        sending.value = false
    }
}

const toolbarConfig = {
    excludeKeys: ["uploadVideo"]
}

const editorConfig = {
    MENU_CONF: {
        'uploadImage': {
            async customUpload() {
                message.error(t('tooLarge'))
            },
            maxFileSize: 1 * 1024 * 1024,
            base64LimitSize: 1 * 1024 * 1024,
        }
    }
}

onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor == null) return
    editor.destroy()
})

const handleCreated = (editor: IDomEditor) => {
    editorRef.value = editor;
}
</script>

<template>
    <div class="tw:mx-auto tw:w-full tw:max-w-[920px] tw:text-start">
        <div class="tw:box-border tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-card tw:shadow-xs">
            <div class="composer-title tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:px-5 tw:py-4">
                <div class="tw:min-w-0 tw:space-y-0.5">
                    <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:tracking-tight tw:text-foreground">{{ t('composeMail') }}</h2>
                    <p class="tw:m-0 tw:text-xs tw:text-muted-foreground">{{ t('adminComposeTip') }}</p>
                </div>
                <MailTemplates scope="admin"
                    v-model="sendMailModel" :disabled="sending" @applied="isPreview = false" />
            </div>

            <form class="composer-form tw:space-y-4 tw:p-5" @submit.prevent="send">
                <div class="composer-fields tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
                    <div class="tw:space-y-1.5">
                        <label for="admin-send-mail-sender-address" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('senderAddress') }} <span class="tw:text-destructive">*</span>
                        </label>
                        <UiInput id="admin-send-mail-sender-address" v-model="sendMailModel.fromMail" />
                    </div>
                    <div class="tw:space-y-1.5">
                        <label for="admin-send-mail-sender-name" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('senderName') }}
                        </label>
                        <UiInput id="admin-send-mail-sender-name" v-model="sendMailModel.fromName" />
                    </div>
                    <div class="tw:space-y-1.5">
                        <label for="admin-send-mail-recipient-address" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('recipientAddress') }} <span class="tw:text-destructive">*</span>
                        </label>
                        <UiInput id="admin-send-mail-recipient-address" v-model="sendMailModel.toMail" />
                    </div>
                    <div class="tw:space-y-1.5">
                        <label for="admin-send-mail-recipient-name" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('recipientName') }}
                        </label>
                        <UiInput id="admin-send-mail-recipient-name" v-model="sendMailModel.toName" />
                    </div>
                </div>

                <div class="tw:space-y-1.5">
                    <label for="admin-send-mail-subject" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('subject') }} <span class="tw:text-destructive">*</span>
                    </label>
                    <UiInput id="admin-send-mail-subject" v-model="sendMailModel.subject" />
                </div>

                <div class="tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-background">
                    <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:bg-muted/30 tw:px-3.5 tw:py-2.5">
                        <span id="admin-send-mail-content-label" class="tw:text-xs tw:font-semibold tw:text-foreground">
                            {{ t('content') }} <span class="tw:text-destructive">*</span>
                        </span>
                        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                            <div
                                role="radiogroup"
                                aria-labelledby="admin-send-mail-content-label"
                                class="tw:inline-flex tw:items-center tw:rounded-lg tw:border tw:border-border tw:bg-muted/50 tw:p-0.5"
                            >
                                <UiRadio
                                    v-for="option in contentTypes"
                                    :key="option.value"
                                    v-model="sendMailModel.contentType"
                                    name="admin-send-mail-content-type"
                                    :value="option.value"
                                    variant="segmented"
                                >
                                    {{ option.label }}
                                </UiRadio>
                            </div>
                            <UiButton v-if="sendMailModel.contentType !== 'text'" variant="outline" size="sm"
                                @click="isPreview = !isPreview">
                                <Pencil v-if="isPreview" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                                <Eye v-else class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                                <span>{{ isPreview ? t('edit') : t('preview') }}</span>
                            </UiButton>
                        </div>
                    </div>

                    <div v-if="isPreview && sendMailModel.contentType !== 'text'" class="compose-preview tw:min-h-[340px] tw:p-4">
                        <ShadowHtmlComponent :htmlContent="previewContent" :isDark="isDark" />
                    </div>
                    <div v-else-if="sendMailModel.contentType === 'rich'" class="rich-editor">
                        <Toolbar :defaultConfig="toolbarConfig" :editor="editorRef" mode="default" />
                        <Editor v-model="sendMailModel.content" :defaultConfig="editorConfig" mode="default"
                            @onCreated="handleCreated" />
                    </div>
                    <div v-else class="compose-textarea">
                        <textarea
                            v-model="sendMailModel.content"
                            rows="14"
                            :placeholder="t('contentPlaceholder')"
                            :aria-label="t('content')"
                            class="tw:box-border tw:block tw:min-h-[320px] tw:w-full tw:resize-y tw:border-0 tw:bg-transparent tw:p-3.5 tw:font-sans tw:text-sm tw:leading-relaxed tw:text-foreground tw:outline-none tw:placeholder:text-muted-foreground"
                        />
                    </div>
                </div>

                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-t tw:border-border tw:pt-4">
                    <span class="tw:text-xs tw:text-muted-foreground">{{ t('draftSaved') }}</span>
                    <UiButton variant="brand" size="md" :loading="sending" :disabled="sending" @click="send">
                        <Send v-if="!sending" class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ t('send') }}</span>
                    </UiButton>
                </div>
            </form>
        </div>
    </div>
</template>

<style scoped>
.rich-editor {
    background: #fff;
}

.rich-editor :deep(.w-e-toolbar) {
    border-bottom: 1px solid #e5e7eb;
}

.rich-editor :deep(.w-e-text-container),
.rich-editor :deep(.w-e-scroll) {
    min-height: 340px;
}

@media (max-width: 640px) {
    .rich-editor :deep(.w-e-toolbar) {
        overflow-x: auto;
    }
}
</style>
