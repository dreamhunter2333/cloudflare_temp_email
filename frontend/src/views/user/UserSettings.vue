<script setup lang="ts">
import { h, ref, useId } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { startRegistration, type PublicKeyCredentialCreationOptionsJSON } from '@simplewebauthn/browser';
import { NButton, type DataTableColumns } from 'naive-ui'
import { KeyRound, LogOut, Plus } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import { useIsMobile } from '../../utils/composables'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

interface PasskeyItem {
    passkey_id: string
    passkey_name: string
    created_at: string
    updated_at: string
}

interface NavigatorWithUserAgentData extends Navigator {
    userAgentData?: {
        platform?: string
    }
}

const { userJwt, userSettings } = useGlobalState()
const isMobile = useIsMobile()
const createPasskeyLoading = ref(false)
const renamePasskeyLoading = ref(false)
const deletePasskeyLoading = ref(false)
const message = useMessage()

const showLogout = ref(false)
const showCreatePasskey = ref(false)
const passkeyName = ref('')
const showPasskeyList = ref(false)
const showRenamePasskey = ref(false)
const showDeletePasskey = ref(false)
const currentPasskeyId = ref<string | null>(null)
const currentPasskeyName = ref('')
const deletePasskeyId = ref<string | null>(null)

const { t } = useScopedI18n('views.user.UserSettings')
const { t: accountT } = useScopedI18n('views.index.AccountSettings')
const passkeyFieldPrefix = useId()
const createPasskeyInputId = `${passkeyFieldPrefix}-create-passkey`
const renamePasskeyInputId = `${passkeyFieldPrefix}-rename-passkey`


const logout = async () => {
    userJwt.value = '';
    location.reload()
}

const createPasskey = async () => {
    if (createPasskeyLoading.value) {
        return
    }
    createPasskeyLoading.value = true
    try {
        const options = await api.fetch<PublicKeyCredentialCreationOptionsJSON>(`/user_api/passkey/register_request`, {
            method: 'POST',
            body: JSON.stringify({
                domain: location.hostname,
            })
        })
        const credential = await startRegistration({ optionsJSON: options })

        // Send the result to the server and return the promise.
        await api.fetch(`/user_api/passkey/register_response`, {
            method: 'POST',
            body: JSON.stringify({
                origin: location.origin,
                passkey_name: passkeyName.value || (
                    ((window.navigator as NavigatorWithUserAgentData).userAgentData?.platform || "Unknown")
                    + ": " + Math.random().toString(36).substring(7)
                ),
                credential
            })
        })
        message.success(t('passkeyCreated'));
    } catch (e) {
        console.error(e)
        message.error(getErrorMessage(e))
    } finally {
        createPasskeyLoading.value = false
        passkeyName.value = ''
        showCreatePasskey.value = false
    }
}

const openRenamePasskey = (row: PasskeyItem) => {
    if (renamePasskeyLoading.value) return;
    showRenamePasskey.value = true;
    currentPasskeyId.value = row.passkey_id;
}

const openDeletePasskey = (row: PasskeyItem) => {
    if (deletePasskeyLoading.value) return;
    deletePasskeyId.value = row.passkey_id;
    showDeletePasskey.value = true;
}

const passkeyFields = [
    {
        title: "Passkey ID",
        key: "passkey_id"
    },
    {
        title: t('passkey_name'),
        key: "passkey_name"
    },
    {
        title: t('created_at'),
        key: "created_at"
    },
    {
        title: t('updated_at'),
        key: "updated_at"
    }
] as const

const passkeyColumns: DataTableColumns<PasskeyItem> = [
    ...passkeyFields,
    {
        title: t('actions'),
        key: 'actions',
        render(row) {
            return h('div', [
                [
                    h(NButton,
                        {
                            tertiary: true,
                            type: "primary",
                            onClick: () => openRenamePasskey(row)
                        },
                        { default: () => t('renamePasskey') }
                    ),
                    h(NButton,
                        {
                            tertiary: true,
                            type: "error",
                            onClick: () => openDeletePasskey(row)
                        },
                        { default: () => t('deletePasskey') }
                    ),
                ]
            ])
        }
    }
]

const passkeyData = ref<PasskeyItem[]>([])

const fetchPasskeyList = async () => {
    try {
        const data = await api.fetch<PasskeyItem[]>(`/user_api/passkey`)
        passkeyData.value = data
    } catch (e) {
        console.error(e)
        message.error(getErrorMessage(e))
    }
}

const renamePasskey = async () => {
    if (renamePasskeyLoading.value) {
        return
    }
    renamePasskeyLoading.value = true
    try {
        await api.fetch(`/user_api/passkey/rename`, {
            method: 'POST',
            body: JSON.stringify({
                passkey_name: currentPasskeyName.value,
                passkey_id: currentPasskeyId.value
            })
        })
        await fetchPasskeyList()
    } catch (e) {
        console.error(e)
        message.error(getErrorMessage(e))
    } finally {
        renamePasskeyLoading.value = false
        currentPasskeyName.value = ''
        showRenamePasskey.value = false
    }
}

const deletePasskey = async () => {
    const targetId = deletePasskeyId.value
    if (deletePasskeyLoading.value || !targetId) {
        return
    }
    deletePasskeyLoading.value = true
    try {
        await api.fetch(`/user_api/passkey/${targetId}`, {
            method: 'DELETE'
        })
        await fetchPasskeyList()
        if (deletePasskeyId.value === targetId) {
            showDeletePasskey.value = false
            deletePasskeyId.value = null
        }
    } catch (e) {
        console.error(e)
        message.error(getErrorMessage(e))
    } finally {
        deletePasskeyLoading.value = false
    }
}
</script>

<template>
    <div class="tw:mx-auto tw:w-full tw:max-w-[800px] tw:text-start" v-if="userSettings.user_email">
        <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs tw:space-y-3">
            <div class="tw:flex tw:flex-col tw:gap-2.5">
                <UiButton variant="brand" size="md" block @click="showCreatePasskey = true">
                    <Plus class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('createPasskey') }}</span>
                </UiButton>
                <UiButton variant="outline" size="md" block @click="showPasskeyList = true; fetchPasskeyList();">
                    <KeyRound class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('showPasskeyList') }}</span>
                </UiButton>
            </div>
            <UiAlert variant="info">
                <span>{{ t('passordTip') }}</span>
            </UiAlert>
            <UiSeparator />
            <UiButton variant="destructive-outline" size="md" block @click="showLogout = true">
                <LogOut class="tw:h-4 tw:w-4 tw:shrink-0" />
                <span>{{ t('logout') }}</span>
            </UiButton>
        </div>

        <UiDialog
            :show="showCreatePasskey"
            :title="t('createPasskey')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!createPasskeyLoading) showCreatePasskey = val }"
        >
            <div class="tw:space-y-1.5">
                <label :for="createPasskeyInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('passkey_name') }}</label>
                <UiInput v-model="passkeyName" :input-id="createPasskeyInputId" :placeholder="t('passkeyNamePlaceholder')" />
            </div>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton
                    variant="outline"
                    size="sm"
                    class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
                    :disabled="createPasskeyLoading"
                    @click="showCreatePasskey = false"
                >{{ accountT('cancel') }}</UiButton>
                <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="createPasskeyLoading" @click="createPasskey">
                    {{ t('createPasskey') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog
            :show="showRenamePasskey"
            :title="t('renamePasskey')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!renamePasskeyLoading) showRenamePasskey = val }"
        >
            <div class="tw:space-y-1.5">
                <label :for="renamePasskeyInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('passkey_name') }}</label>
                <UiInput v-model="currentPasskeyName" :input-id="renamePasskeyInputId" :placeholder="t('renamePasskeyNamePlaceholder')" />
            </div>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton
                    variant="outline"
                    size="sm"
                    class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
                    :disabled="renamePasskeyLoading"
                    @click="showRenamePasskey = false"
                >{{ accountT('cancel') }}</UiButton>
                <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="renamePasskeyLoading" @click="renamePasskey">
                    {{ t('renamePasskey') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog v-model:show="showPasskeyList" :title="t('showPasskeyList')" class="tw:max-w-[760px]">
            <div v-if="isMobile" class="tw:space-y-3">
                <n-empty v-if="!passkeyData.length" />
                <div v-for="row in passkeyData" :key="row.passkey_id" class="tw:rounded-lg tw:border tw:border-border tw:p-3 tw:text-start">
                    <dl class="tw:m-0 tw:space-y-2 tw:wrap-anywhere">
                        <div v-for="field in passkeyFields" :key="field.key">
                            <dt class="tw:text-xs tw:text-muted-foreground">{{ field.title }}</dt>
                            <dd class="tw:m-0 tw:text-sm">{{ row[field.key] }}</dd>
                        </div>
                    </dl>
                    <div class="tw:mt-3 tw:grid tw:gap-2">
                        <UiButton variant="outline" class="tw:h-auto tw:min-h-9 tw:whitespace-normal" @click="openRenamePasskey(row)">
                            {{ t('renamePasskey') }}
                        </UiButton>
                        <UiButton variant="destructive-outline" class="tw:h-auto tw:min-h-9 tw:whitespace-normal" @click="openDeletePasskey(row)">
                            {{ t('deletePasskey') }}
                        </UiButton>
                    </div>
                </div>
            </div>
            <div v-else class="tw:max-w-full tw:overflow-x-auto tw:rounded-lg tw:border tw:border-border">
                <n-data-table :columns="passkeyColumns" :data="passkeyData" :bordered="false" embedded />
            </div>
        </UiDialog>

        <UiDialog
            :show="showDeletePasskey"
            :title="t('deletePasskey')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!deletePasskeyLoading) showDeletePasskey = val }"
        >
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ `${t('deletePasskey')}?` }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton
                    variant="outline"
                    size="sm"
                    class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
                    :disabled="deletePasskeyLoading"
                    @click="showDeletePasskey = false"
                >{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="deletePasskeyLoading" @click="deletePasskey">
                    {{ t('deletePasskey') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog v-model:show="showLogout" :title="t('logout')" class="tw:max-w-[440px]">
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('logoutConfirm') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="showLogout = false">{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="logout">
                    {{ t('logout') }}
                </UiButton>
            </div>
        </UiDialog>
    </div>
</template>
