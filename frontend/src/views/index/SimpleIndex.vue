<script setup lang="ts">
import { ref, onMounted, computed, watch, onBeforeUnmount } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useMessage } from 'naive-ui'
import {
    ChevronLeft,
    ChevronRight,
    Copy,
    Inbox,
    Maximize2,
    RefreshCw,
    Settings,
    X
} from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api, UnauthorizedError } from '../../api'
import Login from '../common/Login.vue'
import AccountSettings from './AccountSettings.vue'
import { processItem, type MailItem } from '../../utils/email-parser'
import type { MailTranslationState } from '../../components/mail-ai-processing/useMailProcessing'
import MailContentRenderer from '../../components/MailContentRenderer.vue'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiButton from '@/components/ui/UiButton.vue'
import { useUiLabel } from '@/components/ui/useUiLabel'

const { jwt, settings, useSimpleIndex, showAddressCredential, openSettings, loading, inboxShowTotal } = useGlobalState()
const message = useMessage()

interface MailsResponse {
    results: MailItem[]
    count?: number
    hasMore?: boolean
}

interface PageRequest {
    page: number
}

// 邮件数据
const currentPage = ref(1)
const totalCount = ref(0)
const hasMore = ref<boolean | undefined>()
let requestedPage: PageRequest | null = null
const currentMail = ref<MailItem | null>(null)
const mailTranslation = ref<MailTranslationState | null>(null)
watch(() => currentMail.value?.id, () => { mailTranslation.value = null; })
const showAccountSettingsCard = ref(false)
const accountSettingsCard = ref<HTMLElement | null>(null)
const currentAutoRefreshInterval = ref(60)
const timer = ref<ReturnType<typeof setInterval> | null>(null)
const refreshPaused = ref(false)

const { t } = useScopedI18n('views.index.SimpleIndex')
const uiLabel = useUiLabel()

const openAccountSettings = () => {
    mailTranslation.value = null
    showAccountSettingsCard.value = true
}

// 复制地址
const copyAddress = async () => {
    try {
        await navigator.clipboard.writeText(settings.value.address)
        message.success(t('addressCopied'))
    } catch (error) {
        message.error('复制失败')
    }
}

// 获取邮件数据
const fetchMails = async () => {
    if (!settings.value.address) return
    const request = { page: currentPage.value }
    requestedPage = request
    try {
        const pagination = inboxShowTotal.value ? '' : '&pagination=simple'
        const { results, count, hasMore: more } = await api.fetch<MailsResponse>(`/api/mails?limit=1&offset=${request.page - 1}${pagination}`)
        if (requestedPage !== request) return
        refreshPaused.value = false
        if (typeof more === 'boolean' && !results.length && request.page > 1) {
            currentPage.value = 1
            return
        }
        const rawMail = results && results.length > 0 ? results[0] : null
        const mail = rawMail ? await processItem(rawMail) : null
        if (requestedPage !== request) return
        if (typeof count === 'number' && (request.page === 1 || count > 0)) totalCount.value = count
        hasMore.value = typeof more === 'boolean' ? more : undefined
        currentMail.value = mail
        return true
    } catch (error) {
        if (requestedPage !== request) return
        if (error instanceof UnauthorizedError) refreshPaused.value = true
        console.error('Failed to fetch mails:', error)
        message.error('获取邮件失败')
    } finally {
        if (requestedPage === request) requestedPage = null
    }
}

const toggleCurrentMailUnread = async () => {
    if (!currentMail.value || !openSettings.value.enableMailReadStatus) return
    const mail = currentMail.value
    const previousValue = mail.is_unread
    const isUnread = previousValue !== 1
    mail.is_unread = isUnread ? 1 : 0
    try {
        await api.fetch(`/api/mails/${mail.id}/read`, {
            method: 'PATCH',
            body: JSON.stringify({ isUnread }),
            showLoading: false
        })
        message.success(t('readStatusUpdated'))
    } catch {
        mail.is_unread = previousValue
    }
}

// 删除邮件
const deleteMail = async () => {
    if (!currentMail.value) return;
    try {
        await api.fetch(`/api/mails/${currentMail.value.id}`, { method: 'DELETE' });
        message.success(t('deleteSuccess'));
        currentMail.value = null;
        await refreshMails();
    } catch (error) {
        console.error('Failed to delete mail:', error);
        message.error('删除邮件失败');
    }
}

// 刷新邮件
const refreshMails = async () => {
    if (loading.value) return
    currentPage.value = 1
    showAccountSettingsCard.value = false
    currentAutoRefreshInterval.value = 60
    if (!(await fetchMails())) return
    message.success(t('refreshSuccess'))
}

// 分页控制
const currentPageDisplay = computed(() => currentPage.value)
const totalPages = computed(() => Math.max(1, totalCount.value))
const canGoPrev = computed(() => currentPage.value > 1)
const canGoNext = computed(() => hasMore.value ?? (currentPage.value < totalPages.value))
const isFirstPage = computed(() => currentPage.value === 1)
const canAutoRefresh = computed(() => isFirstPage.value && !refreshPaused.value)

const prevPage = async () => {
    if (canGoPrev.value) {
        currentPage.value--
    }
}

const nextPage = async () => {
    if (canGoNext.value) {
        currentPage.value++
    }
}

// 监听页面变化
watch(currentPage, () => {
    if (requestedPage?.page !== currentPage.value) fetchMails()
})

onMounted(async () => {
    // 启动自动刷新
    timer.value = setInterval(async () => {
        if (!canAutoRefresh.value) {
            currentAutoRefreshInterval.value = 60
            return
        }
        if (accountSettingsCard.value?.querySelector('[data-custom-model-editing]')) return

        if (--currentAutoRefreshInterval.value <= 0) {
            await refreshMails()
        }
    }, 1000)
    await api.getSettings()
    if (timer.value !== null) await fetchMails()
})

onBeforeUnmount(() => {
    if (timer.value !== null) {
        clearInterval(timer.value)
        timer.value = null
    }
    requestedPage = null
})
</script>

<template>
    <div class="tw:mx-auto tw:w-full tw:max-w-[800px] tw:space-y-4">
        <div v-if="!settings.address">
            <Login />
        </div>

        <template v-else>
            <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs tw:space-y-3.5">
                <div class="tw:text-center">
                    <AddressSelect :showCopy="false" size="small" />
                </div>
                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-2">
                    <UiButton variant="brand" size="sm" :loading="loading" @click="refreshMails">
                        <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('refreshMails') }}</span>
                    </UiButton>
                    <UiButton variant="outline" size="sm" @click="copyAddress">
                        <Copy class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('copyAddress') }}</span>
                    </UiButton>
                    <UiButton variant="outline" size="sm" @click="useSimpleIndex = false">
                        <Maximize2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('exitSimpleIndex') }}</span>
                    </UiButton>
                    <UiButton variant="outline" size="sm" @click="openAccountSettings">
                        <Settings class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('mailboxSettings') }}</span>
                    </UiButton>
                </div>
                <p v-if="canAutoRefresh" class="tw:m-0 tw:text-center tw:text-xs tw:tabular-nums tw:text-muted-foreground">
                    {{ t('refreshAfter', { msg: Math.max(0, currentAutoRefreshInterval) }) }}
                </p>
            </div>

            <!-- 账户设置卡片 -->
            <div v-if="showAccountSettingsCard" ref="accountSettingsCard"
                class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs tw:text-start">
                <div class="tw:mb-4 tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:pb-3">
                    <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">{{ t('mailboxSettings') }}</h2>
                    <UiButton variant="ghost" size="icon-sm" @click="showAccountSettingsCard = false" :aria-label="uiLabel('close', 'Close')">
                        <X class="tw:h-4 tw:w-4" />
                    </UiButton>
                </div>
                <AccountSettings />
            </div>

            <div v-else class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs tw:text-start">
                <div v-if="hasMore === undefined ? totalCount > 1 : (!isFirstPage || hasMore)"
                    class="tw:mb-4 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:border-b tw:border-border tw:pb-3">
                    <UiButton variant="ghost" size="xs" :disabled="!canGoPrev" @click="prevPage">
                        <ChevronLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
                        <span>{{ t('prevPage') }}</span>
                    </UiButton>
                    <span v-if="hasMore === undefined" class="tw:text-xs tw:tabular-nums tw:text-muted-foreground">
                        {{ t('mailCount', { current: currentPageDisplay, total: totalCount }) }}
                    </span>
                    <UiButton variant="ghost" size="xs" :disabled="!canGoNext" class="tw:ms-auto" @click="nextPage">
                        <span>{{ t('nextPage') }}</span>
                        <ChevronRight class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
                    </UiButton>
                </div>

                <div v-if="!currentMail" class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:py-12 tw:text-center">
                    <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
                        <Inbox class="tw:h-6 tw:w-6" />
                    </span>
                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('noMails') }}</p>
                </div>
                <div v-else>
                    <h3 v-if="mailTranslation?.subject ?? currentMail.subject"
                        class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground tw:wrap-anywhere"
                        :class="{ 'mail-title-unread': openSettings.enableMailReadStatus && currentMail.is_unread === 1 }">
                        {{ mailTranslation?.subject ?? currentMail.subject }}
                    </h3>
                    <div class="tw:mt-4">
                        <MailContentRenderer v-model:translation="mailTranslation" :mail="currentMail" :showEMailTo="false" :showReply="false"
                            :enableUserDeleteEmail="openSettings.enableUserDeleteEmail" :showSaveS3="false"
                            :enableMailReadStatus="openSettings.enableMailReadStatus"
                            :enableMailProcessing="settings.enableMailProcessing || settings.enableCustomMailProcessing"
                            :onUpdateMailReadStatus="toggleCurrentMailUnread"
                            :onDelete="deleteMail" />
                    </div>
                </div>
            </div>
        </template>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt" />
    </div>
</template>

<style scoped>
.mail-title-unread {
    font-weight: 700;
}

.mail-title-unread::before {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-inline-end: 8px;
    border-radius: 50%;
    background: var(--brand);
    content: '';
    vertical-align: middle;
}
</style>
