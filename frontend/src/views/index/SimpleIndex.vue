<script setup lang="ts">
import { ref, onMounted, computed, watch, onBeforeUnmount, type ComponentPublicInstance } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useMessage } from 'naive-ui'
import {
    ExitToAppFilled,
    ContentCopyFilled,
    RefreshFilled,
    ArrowBackIosNewFilled,
    ArrowForwardIosFilled,
    SettingsFilled
} from '@vicons/material'

import { useGlobalState } from '../../store'
import { api, mailboxKey, UnauthorizedError } from '../../api'
import Login from '../common/Login.vue'
import AccountSettings from './AccountSettings.vue'
import { processItem, type MailItem } from '../../utils/email-parser'
import type { MailTranslationState } from '../../components/mail-ai-processing/useMailProcessing'
import MailContentRenderer from '../../components/MailContentRenderer.vue'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'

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
const accountSettingsCard = ref<ComponentPublicInstance | null>(null)
const currentAutoRefreshInterval = ref(60)
const timer = ref<ReturnType<typeof setInterval> | null>(null)
const refreshPaused = ref(false)

const { t } = useScopedI18n('views.index.SimpleIndex')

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
    const mailbox = mailboxKey.value
    try {
        const pagination = inboxShowTotal.value ? '' : '&pagination=simple'
        const { results, count, hasMore: more } = await api.fetch<MailsResponse>(`/api/mails?limit=1&offset=${request.page - 1}${pagination}`)
        if (requestedPage !== request || mailbox !== mailboxKey.value) return
        if (typeof more === 'boolean' && !results.length && request.page > 1) {
            currentPage.value = 1
            return
        }
        const rawMail = results && results.length > 0 ? results[0] : null
        const mail = rawMail ? await processItem(rawMail) : null
        if (requestedPage !== request || mailbox !== mailboxKey.value) return
        refreshPaused.value = false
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
        if (accountSettingsCard.value?.$el.querySelector('[data-custom-model-editing]')) return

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
    <div class="center">
        <div v-if="!settings.address">
            <n-card :bordered="false" embedded>
                <Login />
            </n-card>
        </div>

        <div v-else>
            <n-card :bordered="false" embedded>
                <div style="text-align: center; margin-bottom: 16px; font-size: 18px;">
                    <AddressSelect :showCopy="false" size="small" />
                </div>
                <n-flex justify="center">
                    <n-button @click="refreshMails" :loading="loading" type="primary" tertiary size="small">
                        <template #icon>
                            <n-icon>
                                <RefreshFilled />
                            </n-icon>
                        </template>
                        {{ t('refreshMails') }}
                    </n-button>
                    <n-button @click="copyAddress" tertiary size="small">
                        <template #icon>
                            <n-icon>
                                <ContentCopyFilled />
                            </n-icon>
                        </template>
                        {{ t('copyAddress') }}
                    </n-button>
                    <n-button @click="useSimpleIndex = false" tertiary size="small">
                        <template #icon>
                            <n-icon>
                                <ExitToAppFilled />
                            </n-icon>
                        </template>
                        {{ t('exitSimpleIndex') }}
                    </n-button>
                    <n-button @click="openAccountSettings" tertiary size="small">
                        <template #icon>
                            <n-icon>
                                <SettingsFilled />
                            </n-icon>
                        </template>
                        {{ t('mailboxSettings') }}
                    </n-button>
                </n-flex>
                <div v-if="canAutoRefresh" style="text-align: center; margin-top: 12px;">
                    <n-text depth="3" size="12">
                        {{ t('refreshAfter', { msg: Math.max(0, currentAutoRefreshInterval) }) }}
                    </n-text>
                </div>
            </n-card>

            <!-- 账户设置卡片 -->
            <n-card v-if="showAccountSettingsCard" ref="accountSettingsCard" :bordered="false" embedded closable
                @close="showAccountSettingsCard = false" :title="t('mailboxSettings')">
                <AccountSettings />
            </n-card>

            <n-card v-else :bordered="false" embedded style="text-align: start;">

                <div v-if="hasMore === undefined ? totalCount > 1 : (!isFirstPage || hasMore)">
                    <n-flex justify="space-between">
                        <n-button @click="prevPage" :disabled="!canGoPrev" text size="small">
                            <template #icon>
                                <n-icon>
                                    <ArrowBackIosNewFilled />
                                </n-icon>
                            </template>
                            {{ t('prevPage') }}
                        </n-button>
                        <n-text v-if="hasMore === undefined" size="small">
                            {{ t('mailCount', { current: currentPageDisplay, total: totalCount }) }}
                        </n-text>
                        <n-button @click="nextPage" :disabled="!canGoNext" text size="small" icon-placement="right">
                            <template #icon>
                                <n-icon>
                                    <ArrowForwardIosFilled />
                                </n-icon>
                            </template>
                            {{ t('nextPage') }}
                        </n-button>
                    </n-flex>
                </div>

                <div v-if="!currentMail" class="no-mail">
                    <n-empty :description="t('noMails')" />
                </div>
                <div v-else>
                    <h3 v-if="mailTranslation?.subject ?? currentMail.subject"
                        :class="{ 'mail-title-unread': openSettings.enableMailReadStatus && currentMail.is_unread === 1 }">
                        {{ mailTranslation?.subject ?? currentMail.subject }}
                    </h3>
                    <div style="margin-top: 16px;">
                        <MailContentRenderer v-model:translation="mailTranslation" :mail="currentMail" :showEMailTo="false" :showReply="false"
                            :enableUserDeleteEmail="openSettings.enableUserDeleteEmail" :showSaveS3="false"
                            :enableMailReadStatus="openSettings.enableMailReadStatus"
                            :enableMailProcessing="settings.enableMailProcessing || settings.enableCustomMailProcessing"
                            :onUpdateMailReadStatus="toggleCurrentMailUnread"
                            :onDelete="deleteMail" />
                    </div>
                </div>
            </n-card>
        </div>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt" />
    </div>
</template>

<style scoped>
.center {
    max-width: 800px;
    margin: 0 auto;
}

.n-card {
    margin-top: 20px;
    width: 100%;
}

.mail-title-unread {
    font-weight: 700;
}

.mail-title-unread::before {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-inline-end: 8px;
    border-radius: 50%;
    background: #2080f0;
    content: '';
    vertical-align: middle;
}
</style>
