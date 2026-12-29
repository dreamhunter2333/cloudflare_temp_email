<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import type { IDomEditor } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { useScopedI18n } from '@/i18n/app'
import { computed, onMounted, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Send } from '@lucide/vue'
import AdminContact from '../common/AdminContact.vue'
import MailTemplates from '../../components/MailTemplates.vue'
import ShadowHtmlComponent from '../../components/ShadowHtmlComponent.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'

import { useGlobalState } from '../../store'
import { decodeAddressToken } from '../../utils/local-address-cache'
import { api } from '../../api'
import { getErrorMessage, getRouterPathWithLang } from '../../utils'
import { blockRemoteContent } from '../../utils/remote-content-policy'
import { sanitizeHtml } from '../../utils/sanitize-html'

interface SendBalanceResponse {
    send_balance: number
    send_access_status?: string
    can_claim_send_balance?: boolean
}

const message = useMessage()
const route = useRoute()
const router = useRouter()
const isPreview = ref(false)
const editorRef = shallowRef<IDomEditor | undefined>()
const sending = ref(false)


const {
    settings, sendMailModel, indexTab, userSettings, userJwt, jwt,
    autoLoadRemoteImages, isDark,
} = useGlobalState()

const balance = ref<SendBalanceResponse | null>(null)
const balanceError = ref("")
const loadSendBalance = async () => {
    balanceError.value = ""
    const token = jwt.value
    if (!token) return
    try {
        const result = await api.fetch<SendBalanceResponse>('/api/send_balance')
        if (jwt.value === token) balance.value = result
    } catch (error) {
        if (jwt.value !== token) return
        balance.value = null
        balanceError.value = getErrorMessage(error)
    }
}

watch(jwt, () => {
    balance.value = null
    loadSendBalance()
})

const templateMailboxId = computed(() => {
    const mailbox = decodeAddressToken(jwt.value)
    const id = Number(mailbox?.address_id)
    return mailbox?.address === settings.value.address && Number.isSafeInteger(id) && id > 0 ? id : null
})

const { t, locale } = useScopedI18n('views.index.SendMail')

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

    const subject = `${sendMailModel.value.subject ?? ''}`.trim()
    const toMail = `${sendMailModel.value.toMail ?? ''}`.trim()
    const content = `${sendMailModel.value.content ?? ''}`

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
        to_name: sendMailModel.value.toName,
        to_mail: toMail,
        subject,
        is_html: sendMailModel.value.contentType != 'text',
        content,
    }

    sending.value = true
    try {
        await api.fetch(`/api/send_mail`,
            {
                method: 'POST',
                body: JSON.stringify(payload)
            })
        sendMailModel.value = {
            fromName: "",
            toName: "",
            toMail: "",
            subject: "",
            contentType: 'text',
            content: "",
        }
        isPreview.value = false
        message.success(t("successSend"));
        indexTab.value = 'sendbox'
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        sending.value = false
    }
}

const canClaim = computed(() => !!balance.value?.can_claim_send_balance)
const canBind = computed(() => !!userJwt.value && !!userSettings.value.user_id)

const goToUserLogin = async () => {
    await router.push({
        path: getRouterPathWithLang('/user/login', locale.value),
        query: { redirect: route.fullPath },
    })
}

const bindForBalance = async () => {
    try {
        await api.bindUserAddress()
        await loadSendBalance()
    } catch (error) {
        message.error(getErrorMessage(error))
    }
}

const requestAccess = async () => {
    try {
        await api.fetch(`/api/request_send_mail_access`,
            {
                method: 'POST',
                body: JSON.stringify({})
            }
        )
        message.success(t("requestSuccess"))
        await loadSendBalance();
    } catch (error) {
        message.error(getErrorMessage(error));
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

onMounted(async () => {
    // make sure user_id is fetched
    if (!userSettings.value.user_id) await api.getUserSettings(message);
    await loadSendBalance();
})
</script>

<template>
    <div class="composer-page" v-if="settings.address">
        <div class="composer-card tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-6 tw:shadow-xs">
            <div class="tw:mb-5 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:pb-4">
                <div class="composer-title">
                    <h2 class="tw:text-foreground">{{ t('composeMail') }}</h2>
                    <span class="tw:text-xs tw:font-mono tw:text-muted-foreground tw:break-all">{{ settings.address }}</span>
                    <MailTemplates v-if="templateMailboxId" :key="templateMailboxId" :scope="`mailbox:${templateMailboxId}`"
                        :address="settings.address" v-model="sendMailModel" :disabled="sending"
                        :delete-only="!((balance?.send_balance ?? 0) > 0)" @applied="isPreview = false" />
                </div>
                <UiBadge v-if="(balance?.send_balance ?? 0) > 0" variant="success" data-testid="send-balance-badge" class="tw:tabular-nums">
                    {{ t('send_balance') }} · {{ balance?.send_balance }}
                </UiBadge>
            </div>

            <UiAlert v-if="balanceError" variant="destructive">
                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
                    <span>{{ balanceError }}</span>
                    <UiButton size="xs" variant="outline" @click="loadSendBalance">{{ t('retryBalance') }}</UiButton>
                </div>
            </UiAlert>
            <div v-else-if="!balance" class="tw:py-6 tw:flex tw:justify-center">
                <n-spin size="small" />
            </div>
            <div v-else-if="!balance.send_balance || balance.send_balance <= 0" class="tw:space-y-4">
                <div class="access-state tw:rounded-xl tw:border tw:border-border tw:bg-muted/30 tw:p-4">
                    <div class="access-copy">
                        <h3 class="tw:text-foreground">{{ t('balanceUnavailable') }}</h3>
                        <p v-if="canClaim" class="tw:text-muted-foreground">{{ t(canBind ? 'bindTip' : 'claimTip') }}</p>
                        <p v-else-if="balance.send_access_status === 'pending'" class="tw:text-muted-foreground">{{ t('requestSuccess') }}</p>
                        <p v-else-if="balance.send_access_status === 'revoked'" class="tw:text-muted-foreground">{{ t('revokedTip') }}</p>
                        <p v-else class="tw:text-muted-foreground">{{ t('requestAccessTip', { address: settings.address }) }}</p>
                    </div>
                    <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                        <UiButton v-if="canClaim && !canBind" variant="brand" size="sm" @click="goToUserLogin">
                            {{ t('loginForBalance') }}
                        </UiButton>
                        <UiButton v-else-if="canClaim" variant="brand" size="sm" @click="bindForBalance">
                            {{ t('bindForBalance') }}
                        </UiButton>
                        <UiButton :variant="canClaim ? 'outline' : 'brand'" size="sm"
                            :disabled="balance.send_access_status === 'pending'"
                            @click="requestAccess">
                            {{ balance.send_access_status === 'pending' ? t('pending') : t('requestAccess') }}
                        </UiButton>
                    </div>
                </div>
                <div class="admin-contact"><AdminContact /></div>
            </div>

            <template v-else>
                <n-form class="composer-form" :model="sendMailModel" label-placement="top">
                    <n-grid cols="1 m:2" responsive="screen" :x-gap="16">
                        <n-grid-item>
                            <n-form-item :label="t('senderAddress')" :label-props="{ for: 'send-mail-sender-address' }">
                                <n-input :value="settings.address" readonly
                                    :input-props="{ id: 'send-mail-sender-address' }" />
                            </n-form-item>
                        </n-grid-item>
                        <n-grid-item>
                            <n-form-item :label="t('senderName')" :label-props="{ for: 'send-mail-sender-name' }">
                                <n-input v-model:value="sendMailModel.fromName"
                                    :input-props="{ id: 'send-mail-sender-name' }" />
                            </n-form-item>
                        </n-grid-item>
                        <n-grid-item>
                            <n-form-item :label="t('recipientAddress')" required
                                :label-props="{ for: 'send-mail-recipient-address' }">
                                <n-input v-model:value="sendMailModel.toMail"
                                    :input-props="{ id: 'send-mail-recipient-address' }" />
                            </n-form-item>
                        </n-grid-item>
                        <n-grid-item>
                            <n-form-item :label="t('recipientName')" :label-props="{ for: 'send-mail-recipient-name' }">
                                <n-input v-model:value="sendMailModel.toName"
                                    :input-props="{ id: 'send-mail-recipient-name' }" />
                            </n-form-item>
                        </n-grid-item>
                    </n-grid>

                    <n-form-item :label="t('subject')" required :label-props="{ for: 'send-mail-subject' }">
                        <n-input v-model:value="sendMailModel.subject"
                            :input-props="{ id: 'send-mail-subject' }" />
                    </n-form-item>

                    <div class="editor-panel">
                        <div class="editor-panel-header">
                            <n-text id="send-mail-content-label" strong>{{ t('content') }} <span
                                    class="required-mark">*</span></n-text>
                            <div class="editor-controls">
                                <n-radio-group class="format-options" v-model:value="sendMailModel.contentType"
                                    size="small" aria-labelledby="send-mail-content-label">
                                    <n-radio-button v-for="option in contentTypes" :key="option.value"
                                        :value="option.value" :label="option.label" />
                                </n-radio-group>
                                <UiButton v-if="sendMailModel.contentType !== 'text'" variant="outline" size="xs"
                                    @click="isPreview = !isPreview">
                                    {{ isPreview ? t('edit') : t('preview') }}
                                </UiButton>
                            </div>
                        </div>

                        <div v-if="isPreview && sendMailModel.contentType !== 'text'" class="compose-preview">
                            <ShadowHtmlComponent :htmlContent="previewContent" :isDark="isDark" />
                        </div>
                        <div v-else-if="sendMailModel.contentType === 'rich'" class="rich-editor">
                            <Toolbar :defaultConfig="toolbarConfig" :editor="editorRef" mode="default" />
                            <Editor v-model="sendMailModel.content" :defaultConfig="editorConfig" mode="default"
                                @onCreated="handleCreated" />
                        </div>
                        <n-input v-else class="compose-textarea" type="textarea" :bordered="false"
                            v-model:value="sendMailModel.content" :placeholder="t('contentPlaceholder')"
                            :input-props="{ 'aria-label': t('content') }"
                            :autosize="{ minRows: 14, maxRows: 24 }" />
                    </div>

                    <div class="composer-actions">
                        <span class="draft-status tw:text-muted-foreground">{{ t('draftSaved') }}</span>
                        <UiButton variant="brand" size="md" :loading="sending" :disabled="sending" @click="send">
                            <Send class="tw:h-4 tw:w-4 tw:shrink-0" />
                            <span>{{ t('send') }}</span>
                        </UiButton>
                    </div>
                </n-form>
            </template>
        </div>
    </div>
</template>

<style scoped>
.composer-page {
    width: 100%;
    padding: 14px 0 24px;
    text-align: start;
}

.composer-card {
    width: min(900px, 100%);
    margin: 0 auto;
}

.composer-title {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px 12px;
}

.composer-title > h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
}

.composer-title .n-text {
    font-size: 13px;
    word-break: break-all;
}

.access-state {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 6px 0 18px;
}

.access-copy h3 {
    margin: 0;
    font-size: 16px;
}

.access-copy p {
    max-width: 640px;
    margin: 8px 0 0;
    line-height: 1.65;
    opacity: 0.72;
}

.admin-contact {
    margin-top: 4px;
}

.editor-panel {
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 10px;
}

.editor-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 46px;
    padding: 6px 10px 6px 14px;
    border-bottom: 1px solid var(--border);
    background: color-mix(in srgb, var(--muted) 35%, transparent);
}

.editor-controls {
    display: flex;
    align-items: center;
    gap: 8px;
}

.required-mark {
    color: #d03050;
}

.format-options {
    display: flex;
}

.format-options :deep(.n-radio-button) {
    min-width: 72px;
    text-align: center;
}

.compose-preview {
    min-height: 360px;
    padding: 18px;
}

.rich-editor {
    background: #fff;
}

.rich-editor :deep(.w-e-toolbar) {
    border-bottom: 1px solid #e5e7eb;
}

.rich-editor :deep(.w-e-text-container) {
    min-height: 360px;
}

.rich-editor :deep(.w-e-scroll) {
    min-height: 360px;
}

.compose-textarea :deep(.n-input__textarea-el),
.compose-textarea :deep(.n-input__placeholder) {
    line-height: 1.7;
    text-align: start;
}

.composer-form :deep(.n-input__input-el) {
    text-align: start;
}

.composer-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid rgba(128, 128, 128, 0.18);
}

.draft-status {
    font-size: 13px;
}

@media (max-width: 640px) {
    .composer-page {
        padding-top: 8px;
    }

    .access-state {
        align-items: stretch;
        flex-direction: column;
        gap: 16px;
    }

    .composer-card :deep(.n-card-header) {
        flex-wrap: wrap;
        gap: 8px 12px;
    }

    .composer-card :deep(.n-card-header__main) {
        flex: 1 1 180px;
        min-width: 0;
    }

    .composer-card :deep(.n-card-header__extra) {
        margin-inline-start: auto;
    }

    .editor-panel-header {
        align-items: flex-start;
        flex-wrap: wrap;
    }

    .editor-controls {
        width: 100%;
        flex-wrap: wrap;
        justify-content: flex-end;
    }

    .format-options {
        max-width: 100%;
    }

    .format-options :deep(.n-radio-button) {
        min-width: 0;
        padding-inline-end: 8px;
        padding-inline-start: 8px;
    }

    .rich-editor :deep(.w-e-toolbar) {
        overflow-x: auto;
    }
}
</style>
