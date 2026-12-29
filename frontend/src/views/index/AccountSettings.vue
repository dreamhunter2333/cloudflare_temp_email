<script setup lang="ts">
import { inject, ref, useId } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { KeyRound, Lock, LogOut, Trash2, Inbox, Send } from '@lucide/vue'
import WebPushSettings from './WebPushSettings.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, getRouterPathWithLang, hashPassword } from '../../utils'
import { decodeAddressToken } from '../../utils/local-address-cache'
import MailboxAiSettings from '../../components/mail-ai-processing/MailboxAiSettings.vue'
import type { useWebPush } from './useWebPush'

const {
    jwt, settings, showAddressCredential, loading, openSettings, isTelegram
} = useGlobalState()
const router = useRouter()
const message = useMessage()
const { enabled, revokeBeforeLogout } = inject<ReturnType<typeof useWebPush>>('webPush')!

const localAddressCache = useLocalStorage<string[]>('LocalAddressCache', [])
const showLogout = ref(false)
const showDeleteAccount = ref(false)
const showClearInbox = ref(false)
const showClearSentItems = ref(false)
const showChangePassword = ref(false)
const newPassword = ref('')
const confirmPassword = ref('')
const passwordFieldPrefix = useId()
const newPasswordId = `${passwordFieldPrefix}-new-password`
const confirmPasswordId = `${passwordFieldPrefix}-confirm-password`
const { locale, t } = useScopedI18n('views.index.AccountSettings')

const logout = async () => {
    if (!await revokeBeforeLogout()) return
    jwt.value = '';
    await router.push(getRouterPathWithLang("/", locale.value))
    location.reload()
}

const deleteAccount = async () => {
    const mailboxJwt = jwt.value;
    const address = decodeAddressToken(mailboxJwt)?.address;
    if (!address || address !== settings.value.address) return location.reload();
    try {
        await api.fetch(`/api/delete_address`, {
            method: 'DELETE',
            mailboxJwt
        });
        if (decodeAddressToken(jwt.value)?.address === address) jwt.value = '';
        localAddressCache.value = localAddressCache.value.filter(token => decodeAddressToken(token)?.address !== address);
        await router.push(getRouterPathWithLang("/", locale.value))
        location.reload()
    } catch (error) {
        message.error(getErrorMessage(error));
    }
};

const clearInbox = async () => {
    try {
        await api.fetch(`/api/clear_inbox`, {
            method: 'DELETE'
        });
        message.success(t("success"));
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        showClearInbox.value = false;
    }
};

const clearSentItems = async () => {
    try {
        await api.fetch(`/api/clear_sent_items`, {
            method: 'DELETE'
        });
        message.success(t("success"));
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        showClearSentItems.value = false;
    }
};

const changePassword = async () => {
    if (newPassword.value !== confirmPassword.value) {
        message.error(t("passwordMismatch"));
        return;
    }
    try {
        await api.fetch(`/api/address_change_password`, {
            method: 'POST',
            body: JSON.stringify({
                new_password: await hashPassword(newPassword.value)
            })
        });
        message.success(t("passwordChanged"));
        newPassword.value = '';
        confirmPassword.value = '';
        showChangePassword.value = false;
    } catch (error) {
        message.error(getErrorMessage(error));
    }
};
</script>

<template>
    <div class="tw:mx-auto tw:flex tw:w-full tw:max-w-[800px] tw:flex-col tw:gap-3 tw:text-start" v-if="settings.address">
        <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs tw:space-y-3">
            <WebPushSettings v-if="!isTelegram && (openSettings.webPushPublicKey || enabled)" />
            <div class="tw:flex tw:flex-col tw:gap-2.5">
                <UiButton variant="brand" size="md" block @click="showAddressCredential = true">
                    <KeyRound class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t(openSettings.addressPasswordLoginOnly ? 'showSessionToken' : 'showAddressCredential') }}</span>
                </UiButton>
                <UiButton v-if="openSettings?.enableAddressPassword" variant="outline" size="md" block @click="showChangePassword = true">
                    <Lock class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('changePassword') }}</span>
                </UiButton>
                <UiButton v-if="openSettings.enableUserDeleteEmail" variant="outline" size="md" block @click="showClearInbox = true">
                    <Inbox class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('clearInbox') }}</span>
                </UiButton>
                <UiButton v-if="openSettings.enableUserDeleteEmail" variant="outline" size="md" block @click="showClearSentItems = true">
                    <Send class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('clearSentItems') }}</span>
                </UiButton>
                <UiButton variant="secondary" size="md" block @click="showLogout = true">
                    <LogOut class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('logout') }}</span>
                </UiButton>
            </div>
            <template v-if="openSettings.enableUserDeleteEmail">
                <UiSeparator class="tw:my-1" />
                <UiButton variant="destructive-outline" size="md" block @click="showDeleteAccount = true">
                    <Trash2 class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('deleteMailbox') }}</span>
                </UiButton>
            </template>
        </div>
        <MailboxAiSettings v-if="settings.enableMailProcessing || settings.enableCustomMailProcessing" class="tw:w-full" />

        <UiDialog v-model:show="showLogout" :title="t('logout')" class="tw:max-w-[440px]">
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('logoutConfirm') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showLogout = false">{{ t('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading" @click="logout">
                    {{ t('logout') }}
                </UiButton>
            </div>
        </UiDialog>
        <UiDialog v-model:show="showDeleteAccount" :title="t('deleteMailbox')" class="tw:max-w-[440px]">
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('deleteAccountConfirm') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showDeleteAccount = false">{{ t('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading" @click="deleteAccount">
                    {{ t('deleteMailbox') }}
                </UiButton>
            </div>
        </UiDialog>
        <UiDialog v-model:show="showClearInbox" :title="t('clearInbox')" class="tw:max-w-[440px]">
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('clearInboxConfirm') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showClearInbox = false">{{ t('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading" @click="clearInbox">
                    {{ t('clearInbox') }}
                </UiButton>
            </div>
        </UiDialog>
        <UiDialog v-model:show="showClearSentItems" :title="t('clearSentItems')" class="tw:max-w-[440px]">
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('clearSentItemsConfirm') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showClearSentItems = false">{{ t('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading" @click="clearSentItems">
                    {{ t('clearSentItems') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog v-model:show="showChangePassword" :title="t('changePassword')" class="tw:max-w-[440px]">
            <div class="tw:space-y-3.5">
                <div class="tw:space-y-1.5">
                    <label :for="newPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('newPassword') }}</label>
                    <UiInput v-model="newPassword" :input-id="newPasswordId" type="password" show-password-toggle @enter="changePassword" />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="confirmPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('confirmPassword') }}</label>
                    <UiInput v-model="confirmPassword" :input-id="confirmPasswordId" type="password" show-password-toggle @enter="changePassword" />
                </div>
            </div>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showChangePassword = false">{{ t('cancel') }}</UiButton>
                <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading" @click="changePassword">
                    {{ t('changePassword') }}
                </UiButton>
            </div>
        </UiDialog>
    </div>
</template>
