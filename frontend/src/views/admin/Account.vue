<script setup lang="ts">
import { ref, h, onMounted, watch, computed, useId } from 'vue';
import {
    NDropdown, useMessage,
    type DropdownOption
} from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import {
    CheckSquare, Eraser, KeyRound, LockKeyhole, Mail, MoreHorizontal,
    Search, SendHorizontal, Trash2
} from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, hashPassword, utcToLocalDate } from '../../utils'
import { renderAddressExpiryCell, useNowMs } from '../../utils/address-expiry-cell'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn, type UiTableSortState } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiPagination from '@/components/ui/UiPagination.vue'

interface AddressRow {
    id: number
    name: string
    created_at: string
    updated_at: string
    expires_at?: string | null
    source_meta?: string | null
    mail_count: number
    send_count: number
}

interface AddressListResponse {
    results: AddressRow[]
    count: number
}

interface BatchOperationOptions {
    shouldSkip?: (address: AddressRow) => boolean
    apiCall: (id: number) => Promise<unknown>
    title: string
    operationName?: string
}

const {
    loading, adminTab, openSettings,
    adminMailTabAddress, adminSendBoxTabAddress,
    useUTCDate
} = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.Account')
const { t: accountT } = useScopedI18n('views.index.AccountSettings')
const { t: mailBoxT } = useScopedI18n('components.MailBox')
const resetPasswordInputId = `${useId()}-new-password`
const nowMs = useNowMs()

const showEmailCredential = ref(false)
const curEmailCredential = ref("")
const curEmailAddress = ref("")
const curDeleteAddressId = ref(0);
const curClearInboxAddressId = ref(0);
const curClearSentItemsAddressId = ref(0);
const showResetPassword = ref(false);
const curResetPasswordAddressId = ref(0);
const newPassword = ref('');

const deleteLoading = ref(false)
const clearInboxLoading = ref(false)
const clearSentLoading = ref(false)
const resetPasswordLoading = ref(false)

// Multi-action mode state
const multiActionMode = ref(false);
const checkedRowKeys = ref<Array<string | number>>([]);
const showMultiActionModal = ref(false);
const batchRunning = ref(false);
const multiActionProgress = ref({ percentage: 0, tip: '0/0' });
const multiActionTitle = ref('');

const selectedCount = computed(() => checkedRowKeys.value.length);
const showMultiActionBar = computed(() => multiActionMode.value || checkedRowKeys.value.length > 0);

const toggleMultiActionMode = () => {
    multiActionMode.value = !multiActionMode.value;
    if (!multiActionMode.value) {
        checkedRowKeys.value = [];
    }
}

const addressQuery = ref("")
const sortBy = ref("")
const sortOrder = ref<'ascend' | 'descend' | false>(false)

const data = ref<AddressRow[]>([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)
const showDeleteAccount = ref(false)
const showClearInbox = ref(false)
const showClearSentItems = ref(false)

const showCredential = async (row: AddressRow) => {
    try {
        curEmailAddress.value = row.name
        curEmailCredential.value = await api.adminShowAddressCredential(row.id)
        showEmailCredential.value = true
    } catch (error) {
        message.error(getErrorMessage(error));
        showEmailCredential.value = false
        curEmailCredential.value = ""
        curEmailAddress.value = ""
    }
}

const deleteEmail = async () => {
    if (deleteLoading.value) return
    deleteLoading.value = true
    try {
        await api.adminDeleteAddress(curDeleteAddressId.value)
        message.success(t("success"));
        await fetchData()
        showDeleteAccount.value = false
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        deleteLoading.value = false
    }
}

const clearInbox = async () => {
    if (clearInboxLoading.value) return
    clearInboxLoading.value = true
    try {
        await api.fetch(`/admin/clear_inbox/${curClearInboxAddressId.value}`, {
            method: 'DELETE'
        });
        message.success(t("success"));
        await fetchData()
        showClearInbox.value = false
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        clearInboxLoading.value = false
    }
}

const clearSentItems = async () => {
    if (clearSentLoading.value) return
    clearSentLoading.value = true
    try {
        await api.fetch(`/admin/clear_sent_items/${curClearSentItemsAddressId.value}`, {
            method: 'DELETE'
        });
        message.success(t("success"));
        await fetchData()
        showClearSentItems.value = false
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        clearSentLoading.value = false
    }
}

const resetPassword = async () => {
    if (resetPasswordLoading.value) return
    const normalizedPassword = newPassword.value.trim()
    if (!normalizedPassword) {
        message.error(t("newPassword"));
        return;
    }
    resetPasswordLoading.value = true
    try {
        await api.fetch(`/admin/address/${curResetPasswordAddressId.value}/reset_password`, {
            method: 'POST',
            body: JSON.stringify({
                password: await hashPassword(normalizedPassword)
            })
        });
        message.success(t("passwordResetSuccess"));
        newPassword.value = '';
        showResetPassword.value = false;
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        resetPasswordLoading.value = false
    }
}

// Multi-action mode functions
const multiActionSelectAll = () => {
    checkedRowKeys.value = data.value.map(item => item.id);
}

const multiActionUnselectAll = () => {
    checkedRowKeys.value = [];
}

// 通用批量操作函数
const executeBatchOperation = async ({
    shouldSkip = () => false,
    apiCall,
    title,
    operationName = 'operation'
}: BatchOperationOptions) => {
    if (batchRunning.value) return;
    try {
        batchRunning.value = true;
        loading.value = true;
        const selectedAddresses = data.value.filter((item) =>
            checkedRowKeys.value.includes(item.id)
        );

        if (selectedAddresses.length === 0) {
            message.error(t('pleaseSelectAddress'));
            return;
        }

        const failedIds: number[] = [];
        const totalCount = selectedAddresses.length;

        multiActionProgress.value = {
            percentage: 0,
            tip: `0/${totalCount}`
        };
        multiActionTitle.value = title;
        showMultiActionModal.value = true;

        for (const [index, address] of selectedAddresses.entries()) {
            try {
                if (!shouldSkip(address)) {
                    await apiCall(address.id);
                }
            } catch (error) {
                console.error(`${operationName} failed for address ${address.id}:`, error);
                failedIds.push(address.id);
            }
            multiActionProgress.value = {
                percentage: Math.floor((index + 1) / totalCount * 100),
                tip: `${index + 1}/${totalCount}`
            };
        }

        await fetchData();
        checkedRowKeys.value = failedIds;
        message.success(t("success"));
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        batchRunning.value = false;
        loading.value = false;
    }
}

const multiActionDeleteAccounts = async () => {
    await executeBatchOperation({
        apiCall: (id) => api.adminDeleteAddress(id),
        title: t('multiDelete') + ' ' + t('success'),
        operationName: 'Delete'
    });
}

const multiActionClearInbox = async () => {
    await executeBatchOperation({
        shouldSkip: (address) => address.mail_count <= 0,
        apiCall: (id) => api.fetch(`/admin/clear_inbox/${id}`, {
            method: 'DELETE'
        }),
        title: t('multiClearInbox') + ' ' + t('success'),
        operationName: 'ClearInbox'
    });
}

const multiActionClearSentItems = async () => {
    await executeBatchOperation({
        shouldSkip: (address) => address.send_count <= 0,
        apiCall: (id) => api.fetch(`/admin/clear_sent_items/${id}`, {
            method: 'DELETE'
        }),
        title: t('multiClearSentItems') + ' ' + t('success'),
        operationName: 'ClearSentItems'
    });
}

const fetchData = async () => {
    try {
        addressQuery.value = addressQuery.value.trim()
        const { results, count: addressCount } = await api.fetch<AddressListResponse>(
            `/admin/address`
            + `?limit=${pageSize.value}`
            + `&offset=${(page.value - 1) * pageSize.value}`
            + (addressQuery.value ? `&query=${addressQuery.value}` : "")
            + (sortBy.value ? `&sort_by=${sortBy.value}` : "")
            + (sortOrder.value ? `&sort_order=${sortOrder.value}` : "")
        );
        data.value = results;
        const visibleIds = new Set(results.map((item) => item.id));
        checkedRowKeys.value = checkedRowKeys.value.filter((id) => visibleIds.has(Number(id)));
        if (page.value === 1 || addressCount > 0) {
            count.value = addressCount ?? 0;
        }
    } catch (error) {
        console.error(error);
        message.error(getErrorMessage(error));
    }
}

const searchData = () => {
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const handleSorterChange = (sorter: UiTableSortState) => {
    sortBy.value = sorter.columnKey ? String(sorter.columnKey) : "";
    sortOrder.value = sorter.order || false;
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const handleRowAction = (key: string, row: AddressRow) => {
    switch (key) {
        case 'credential':
            void showCredential(row)
            break
        case 'viewMails':
            adminMailTabAddress.value = row.name
            adminTab.value = 'mails'
            break
        case 'viewSendBox':
            adminSendBoxTabAddress.value = row.name
            adminTab.value = 'sendBox'
            break
        case 'clearInbox':
            if (clearInboxLoading.value) return
            curClearInboxAddressId.value = row.id
            showClearInbox.value = true
            break
        case 'clearSentItems':
            if (clearSentLoading.value) return
            curClearSentItemsAddressId.value = row.id
            showClearSentItems.value = true
            break
        case 'resetPassword':
            if (resetPasswordLoading.value) return
            curResetPasswordAddressId.value = row.id
            showResetPassword.value = true
            break
        case 'delete':
            if (deleteLoading.value) return
            curDeleteAddressId.value = row.id
            showDeleteAccount.value = true
            break
    }
}

const getRowActionOptions = (row: AddressRow): DropdownOption[] => [
    {
        label: t('showCredential'),
        key: 'credential',
        icon: () => h(KeyRound, { class: 'tw:h-3.5 tw:w-3.5' }),
    },
    ...(row.mail_count > 0 ? [{
        label: t('viewMails'),
        key: 'viewMails',
        icon: () => h(Mail, { class: 'tw:h-3.5 tw:w-3.5' }),
    }] : []),
    ...(row.send_count > 0 ? [{
        label: t('viewSendBox'),
        key: 'viewSendBox',
        icon: () => h(SendHorizontal, { class: 'tw:h-3.5 tw:w-3.5' }),
    }] : []),
    {
        label: t('clearInbox'),
        key: 'clearInbox',
        disabled: row.mail_count <= 0,
        icon: () => h(Eraser, { class: 'tw:h-3.5 tw:w-3.5' }),
    },
    {
        label: t('clearSentItems'),
        key: 'clearSentItems',
        disabled: row.send_count <= 0,
        icon: () => h(Eraser, { class: 'tw:h-3.5 tw:w-3.5' }),
    },
    ...(openSettings.value?.enableAddressPassword ? [{
        label: t('resetPassword'),
        key: 'resetPassword',
        icon: () => h(LockKeyhole, { class: 'tw:h-3.5 tw:w-3.5' }),
    }] : []),
    { type: 'divider', key: 'divider-delete' },
    {
        label: t('delete'),
        key: 'delete',
        icon: () => h(Trash2, { class: 'tw:h-3.5 tw:w-3.5 tw:text-destructive' }),
        props: { class: 'tw:text-destructive' },
    },
]

const columns = computed<UiTableColumn<AddressRow>[]>(() => [
    {
        title: "ID",
        key: "id",
        width: 56,
        fixed: 'left',
        sorter: true,
        sortOrder: sortBy.value === 'id' ? sortOrder.value : false
    },
    {
        title: t('emailAddress'),
        key: "name",
        minWidth: 190,
        sorter: true,
        sortOrder: sortBy.value === 'name' ? sortOrder.value : false,
        render(row) {
            return h('span', { class: 'tw:font-mono tw:text-[13px] tw:text-foreground tw:whitespace-nowrap' }, row.name)
        }
    },
    {
        title: t('created_at'),
        key: "created_at",
        width: 152,
        sorter: true,
        sortOrder: sortBy.value === 'created_at' ? sortOrder.value : false,
        render(row) {
            return h('span', { class: 'tw:text-xs tw:text-muted-foreground tw:whitespace-nowrap tw:tabular-nums' }, utcToLocalDate(row.created_at, useUTCDate.value));
        }
    },
    {
        title: t('updated_at'),
        key: "updated_at",
        width: 152,
        sorter: true,
        sortOrder: sortBy.value === 'updated_at' ? sortOrder.value : false,
        render(row) {
            return h('span', { class: 'tw:text-xs tw:text-muted-foreground tw:whitespace-nowrap tw:tabular-nums' }, utcToLocalDate(row.updated_at, useUTCDate.value));
        }
    },
    ...(openSettings.value.enableAddressExpiry ? [{
        title: t('expires_at'),
        key: "expires_at",
        width: 96,
        render(row: AddressRow) {
            return renderAddressExpiryCell(row.expires_at, useUTCDate.value, t, nowMs.value);
        }
    }] : []),
    {
        title: t('source_meta'),
        key: "source_meta",
        width: 108,
        sorter: true,
        sortOrder: sortBy.value === 'source_meta' ? sortOrder.value : false,
        render(row) {
            const val = row.source_meta;
            if (!val) return h('span', { class: 'tw:text-muted-foreground' }, '—');
            const ipv4Regex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
            const ipv6Regex = /^[0-9a-fA-F:]+$/;
            if (ipv4Regex.test(val) || (val.includes(':') && ipv6Regex.test(val) && !val.startsWith('tg:'))) {
                return h('a', {
                    href: `https://ip.im/${val}`,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    class: 'tw:font-mono tw:text-xs tw:text-brand tw:no-underline tw:hover:underline tw:whitespace-nowrap'
                }, val);
            }
            return h('span', { class: 'tw:font-mono tw:text-xs tw:text-muted-foreground tw:whitespace-nowrap' }, val);
        }
    },
    {
        title: t('mail_count'),
        key: "mail_count",
        width: 82,
        align: 'center',
        sorter: true,
        sortOrder: sortBy.value === 'mail_count' ? sortOrder.value : false,
        render(row) {
            return h('button',
                {
                    type: 'button',
                    'aria-label': row.mail_count > 0 ? `${t('viewMails')} (${row.mail_count})` : String(row.mail_count),
                    title: row.mail_count > 0 ? t('viewMails') : undefined,
                    disabled: row.mail_count <= 0,
                    class: 'tw:inline-flex tw:items-center tw:justify-center tw:border-0 tw:bg-transparent tw:p-0 tw:cursor-pointer tw:disabled:cursor-default',
                    onClick: () => {
                        if (row.mail_count > 0) {
                            adminMailTabAddress.value = row.name;
                            adminTab.value = "mails";
                        }
                    }
                },
                [
                    h(UiBadge, {
                        variant: row.mail_count > 0 ? 'brand' : 'default',
                        class: 'tw:min-w-6 tw:justify-center',
                    }, { default: () => row.mail_count > 99 ? '99+' : String(row.mail_count) }),
                ]
            )
        }
    },
    {
        title: t('send_count'),
        key: "send_count",
        width: 82,
        align: 'center',
        sorter: true,
        sortOrder: sortBy.value === 'send_count' ? sortOrder.value : false,
        render(row) {
            return h('button',
                {
                    type: 'button',
                    'aria-label': row.send_count > 0 ? `${t('viewSendBox')} (${row.send_count})` : String(row.send_count),
                    title: row.send_count > 0 ? t('viewSendBox') : undefined,
                    disabled: row.send_count <= 0,
                    class: 'tw:inline-flex tw:items-center tw:justify-center tw:border-0 tw:bg-transparent tw:p-0 tw:cursor-pointer tw:disabled:cursor-default',
                    onClick: () => {
                        if (row.send_count > 0) {
                            adminSendBoxTabAddress.value = row.name;
                            adminTab.value = "sendBox";
                        }
                    }
                },
                [
                    h(UiBadge, {
                        variant: row.send_count > 0 ? 'brand' : 'default',
                        class: 'tw:min-w-6 tw:justify-center',
                    }, { default: () => row.send_count > 99 ? '99+' : String(row.send_count) }),
                ]
            )
        }
    },
    {
        title: t('actions'),
        key: 'actions',
        width: 60,
        fixed: 'right',
        align: 'center',
        render(row) {
            return h(NDropdown, {
                trigger: 'click',
                placement: 'bottom-end',
                options: getRowActionOptions(row),
                onSelect: (key: string | number) => handleRowAction(String(key), row),
            }, {
                default: () => h('button', {
                    type: 'button',
                    'aria-label': t('actions'),
                    title: t('actions'),
                    class: 'tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground',
                }, [h(MoreHorizontal, { class: 'tw:h-4 tw:w-4' })]),
            })
        }
    }
])

watch([page, pageSize], async () => {
    await fetchData()
})

onMounted(async () => {
    await fetchData()
})
const pendingMultiAction = ref<'delete' | 'clearInbox' | 'clearSent' | null>(null)
const pendingMultiActionTitle = computed(() => {
    if (pendingMultiAction.value === 'delete') return t('multiDelete')
    if (pendingMultiAction.value === 'clearInbox') return t('multiClearInbox')
    if (pendingMultiAction.value === 'clearSent') return t('multiClearSentItems')
    return ''
})
const pendingMultiActionTip = computed(() => {
    if (pendingMultiAction.value === 'delete') return t('multiDeleteTip')
    if (pendingMultiAction.value === 'clearInbox') return t('multiClearInboxTip')
    if (pendingMultiAction.value === 'clearSent') return t('multiClearSentItemsTip')
    return ''
})
const confirmPendingMultiAction = async () => {
    const action = pendingMultiAction.value
    pendingMultiAction.value = null
    if (action === 'delete') await multiActionDeleteAccounts()
    else if (action === 'clearInbox') await multiActionClearInbox()
    else if (action === 'clearSent') await multiActionClearSentItems()
}
const progressCircumference = 2 * Math.PI * 44
const progressDashOffset = computed(() =>
    progressCircumference * (1 - Math.min(100, Math.max(0, multiActionProgress.value.percentage)) / 100)
)
</script>

<template>
    <div class="tw:space-y-3">
        <AddressCredentialModal v-model:show="showEmailCredential" :address="curEmailAddress"
            :jwt="curEmailCredential" />

        <UiDialog
            :show="showDeleteAccount"
            :title="t('deleteMailbox')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!deleteLoading) showDeleteAccount = val }"
        >
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('deleteTip') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="deleteLoading" @click="showDeleteAccount = false">{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || deleteLoading" @click="deleteEmail">
                    {{ t('deleteMailbox') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog
            :show="showClearInbox"
            :title="t('clearInbox')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!clearInboxLoading) showClearInbox = val }"
        >
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('clearInboxTip') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="clearInboxLoading" @click="showClearInbox = false">{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || clearInboxLoading" @click="clearInbox">
                    {{ t('clearInbox') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog
            :show="showClearSentItems"
            :title="t('clearSentItems')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!clearSentLoading) showClearSentItems = val }"
        >
            <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('clearSentItemsTip') }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="clearSentLoading" @click="showClearSentItems = false">{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || clearSentLoading" @click="clearSentItems">
                    {{ t('clearSentItems') }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDialog
            :show="showResetPassword"
            :title="t('resetPassword')"
            class="tw:max-w-[440px]"
            @update:show="(val: boolean) => { if (!resetPasswordLoading) showResetPassword = val }"
        >
            <div class="tw:space-y-1.5">
                <label :for="resetPasswordInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('newPassword') }}</label>
                <UiInput :id="resetPasswordInputId" v-model="newPassword" type="password" show-password-toggle
                    placeholder="" @enter="resetPassword" />
            </div>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="resetPasswordLoading" @click="showResetPassword = false">{{ accountT('cancel') }}</UiButton>
                <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || resetPasswordLoading" @click="resetPassword">
                    {{ t('resetPassword') }}
                </UiButton>
            </div>
        </UiDialog>

        <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
            <UiInput
                v-model="addressQuery"
                size="sm"
                clearable
                :placeholder="t('addressQueryTip')"
                class="tw:min-w-[180px] tw:flex-1"
                @enter="searchData"
            >
                <template #prefix>
                    <Search class="tw:h-3.5 tw:w-3.5" />
                </template>
            </UiInput>
            <UiButton variant="brand" size="sm" @click="searchData">
                <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('query') }}</span>
            </UiButton>
            <UiButton
                :variant="multiActionMode ? 'secondary' : 'outline'"
                size="sm"
                :aria-pressed="multiActionMode"
                @click="toggleMultiActionMode"
            >
                <CheckSquare class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ mailBoxT('multiAction') }}</span>
            </UiButton>
        </div>

        <div
            v-if="showMultiActionBar"
            class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-brand/25 tw:bg-brand-soft/40 tw:p-2.5"
        >
            <UiBadge variant="brand">
                {{ t('selectedItems') }}: {{ selectedCount }}
            </UiBadge>
            <UiButton variant="outline" size="sm" @click="multiActionSelectAll">
                {{ t('selectAll') }}
            </UiButton>
            <UiButton variant="outline" size="sm" @click="multiActionUnselectAll">
                {{ t('unselectAll') }}
            </UiButton>
            <UiButton variant="destructive-outline" size="sm" :disabled="batchRunning" @click="pendingMultiAction = 'delete'">
                {{ t('multiDelete') }}
            </UiButton>
            <UiButton variant="outline" size="sm" :disabled="batchRunning" @click="pendingMultiAction = 'clearInbox'">
                {{ t('multiClearInbox') }}
            </UiButton>
            <UiButton variant="outline" size="sm" :disabled="batchRunning" @click="pendingMultiAction = 'clearSent'">
                {{ t('multiClearSentItems') }}
            </UiButton>
        </div>

        <UiDialog
            :show="pendingMultiAction !== null"
            :title="pendingMultiActionTitle"
            class="tw:max-w-[420px]"
            @update:show="(val: boolean) => { if (!val) pendingMultiAction = null }"
        >
            <p class="tw:m-0 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">{{ pendingMultiActionTip }}</p>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton variant="outline" size="sm" @click="pendingMultiAction = null">{{ accountT('cancel') }}</UiButton>
                <UiButton
                    :variant="pendingMultiAction === 'delete' ? 'destructive' : 'brand'"
                    size="sm"
                    @click="confirmPendingMultiAction"
                >
                    {{ pendingMultiActionTitle }}
                </UiButton>
            </div>
        </UiDialog>

        <UiDataTable
            v-model:checked-row-keys="checkedRowKeys"
            :columns="columns"
            :data="data"
            :row-key="(row: AddressRow) => row.id"
            :selectable="multiActionMode"
            :min-width="960"
            @update:sorter="handleSorterChange"
        >
            <template #footer>
                <UiPagination
                    v-model:page="page"
                    v-model:page-size="pageSize"
                    :item-count="count"
                    :page-sizes="[20, 50, 100]"
                >
                    <template #prefix="{ itemCount }">
                        {{ t('itemCount') }}: {{ itemCount }}
                    </template>
                </UiPagination>
            </template>
        </UiDataTable>

        <!-- Multi-action progress modal -->
        <UiDialog
            :show="showMultiActionModal"
            :title="multiActionTitle"
            class="tw:max-w-[400px]"
            @update:show="(val: boolean) => { if (!batchRunning) showMultiActionModal = val }"
        >
            <div class="tw:flex tw:justify-center tw:py-3">
                <div class="tw:relative tw:inline-flex tw:h-28 tw:w-28 tw:items-center tw:justify-center">
                    <svg class="tw:h-full tw:w-full tw:-rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="7" class="tw:text-muted" />
                        <circle
                            cx="50"
                            cy="50"
                            r="44"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="7"
                            stroke-linecap="round"
                            class="tw:text-brand tw:transition-all tw:duration-200"
                            :stroke-dasharray="progressCircumference"
                            :stroke-dashoffset="progressDashOffset"
                        />
                    </svg>
                    <span class="tw:absolute tw:px-2 tw:text-center tw:text-xs tw:font-medium tw:tabular-nums tw:text-foreground">
                        {{ multiActionProgress.tip }}
                    </span>
                </div>
            </div>
            <div class="tw:mt-4 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton
                    variant="outline"
                    size="sm"
                    class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
                    :disabled="batchRunning"
                    @click="showMultiActionModal = false"
                >
                    OK
                </UiButton>
            </div>
        </UiDialog>
    </div>
</template>

<style scoped>
.admin-table-scroll {
    max-width: 100%;
    overflow-x: auto;
}

.admin-table-scroll :deep(.n-data-table-th) {
    white-space: nowrap;
}

.n-pagination {
    margin-top: 10px;
    margin-bottom: 10px;
}

.n-data-table {
    min-width: 1120px;
}
</style>
