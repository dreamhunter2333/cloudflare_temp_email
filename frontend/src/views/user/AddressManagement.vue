<script setup lang="ts">
import { computed, ref, h, onMounted, watch, useId } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router';
import { NBadge, NPopconfirm, NButton, type DataTableColumns } from 'naive-ui'
import { Search } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, getRouterPathWithLang, utcToLocalDate } from '../../utils'
import { renderAddressExpiryCell, useNowMs } from '../../utils/address-expiry-cell'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'

import Login from '../common/Login.vue';

const { jwt, openSettings, loading, useUTCDate } = useGlobalState()
const message = useMessage()
const router = useRouter()

const { locale, t } = useScopedI18n('views.user.AddressManagement')
const { t: credentialT } = useScopedI18n('components.AddressCredentialModal')
const { t: accountT } = useScopedI18n('views.index.AccountSettings')
const transferEmailInputId = `${useId()}-target-user-email`
const nowMs = useNowMs()

interface BindAddressRow {
    id: number
    name: string
    mail_count: number
    send_count: number
    expires_at?: string | null
}

interface AddressJwtResponse {
    jwt: string
}

interface BindAddressListResponse {
    results: BindAddressRow[]
    count: number
}

const data = ref<BindAddressRow[]>([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)
const addressQuery = ref('')
const activeQuery = ref('')
const showTranferAddress = ref(false)
const transferLoading = ref(false)
const currentAddress = ref("")
const currentAddressId = ref(0)
const targetUserEmail = ref('')
const showAddressCredential = ref(false)
const currentAddressCredential = ref('')
const credentialAddress = ref('')

const showCredential = async (row: BindAddressRow) => {
    try {
        const { jwt: addressCredential } = await api.fetch<AddressJwtResponse>(`/user_api/bind_address_jwt/${row.id}`)
        currentAddressCredential.value = addressCredential
        credentialAddress.value = row.name
        showAddressCredential.value = true
    } catch (error) {
        message.error(getErrorMessage(error))
    }
}

const changeMailAddress = async (address_id: number) => {
    try {
        const res = await api.fetch<AddressJwtResponse>(`/user_api/bind_address_jwt/${address_id}`);
        if (!res.jwt) {
            message.error("jwt not found");
            return;
        }
        jwt.value = res.jwt;
        await router.push(getRouterPathWithLang("/", locale.value))
        location.reload();
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    }
}

const unbindAddress = async (address_id: number) => {
    try {
        const res = await api.fetch(`/user_api/unbind_address`, {
            method: 'POST',
            body: JSON.stringify({ address_id })
        });
        message.success(t('unbindAddress') + " " + t('success'));
        if (page.value === 1) {
            await fetchData();
        } else {
            page.value = 1;
        }
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    }
}

const transferAddress = async () => {
    if (loading.value || transferLoading.value) {
        return;
    }
    if (!targetUserEmail.value) {
        message.error("targetUserEmail is required");
        return;
    }
    if (!currentAddressId.value) {
        message.error("currentAddressId is required");
        return;
    }
    transferLoading.value = true;
    try {
        const res = await api.fetch(`/user_api/transfer_address`, {
            method: 'POST',
            body: JSON.stringify({
                address_id: currentAddressId.value,
                target_user_email: targetUserEmail.value
            })
        });
        message.success(t('transferAddress') + " " + t('success'));
        if (page.value === 1) {
            await fetchData();
        } else {
            page.value = 1;
        }
        showTranferAddress.value = false;
        currentAddressId.value = 0;
        currentAddress.value = "";
        targetUserEmail.value = "";
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    } finally {
        transferLoading.value = false;
    }
}

const fetchData = async () => {
    try {
        const params = new URLSearchParams({
            limit: String(pageSize.value),
            offset: String((page.value - 1) * pageSize.value),
        });
        if (activeQuery.value) params.set('query', activeQuery.value);
        const { results, count: addressCount } = await api.fetch<BindAddressListResponse>(
            `/user_api/bind_address?${params.toString()}`
        );
        data.value = results;
        if (page.value === 1) {
            count.value = addressCount;
        }
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    }
}

const searchData = () => {
    const query = addressQuery.value.trim();
    if (query.length > 100 || /[%_]/.test(query)) {
        message.error(t('invalidQuery'));
        return;
    }
    addressQuery.value = query;
    activeQuery.value = addressQuery.value;
    if (page.value === 1) {
        fetchData();
    } else {
        page.value = 1;
    }
}

const columns = computed<DataTableColumns<BindAddressRow>>(() => [
    {
        title: t('emailAddress'),
        key: "name"
    },
    {
        title: t('mail_count'),
        key: "mail_count",
        render(row) {
            return h(NBadge, {
                value: row.mail_count,
                'show-zero': true,
                max: 99,
                type: "success"
            })
        }
    },
    {
        title: t('send_count'),
        key: "send_count",
        render(row) {
            return h(NBadge, {
                value: row.send_count,
                'show-zero': true,
                max: 99,
                type: "success"
            })
        }
    },
    ...(openSettings.value.enableAddressExpiry ? [{
        title: t('expires_at'),
        key: "expires_at",
        render(row: BindAddressRow) {
            return renderAddressExpiryCell(row.expires_at, useUTCDate.value, t, nowMs.value);
        }
    }] : []),
    {
        title: t('actions'),
        key: 'actions',
        render(row) {
            return h('div', [
                h(NButton,
                    {
                        tertiary: true,
                        type: "primary",
                        onClick: () => showCredential(row)
                    },
                    { default: () => credentialT(openSettings.value.addressPasswordLoginOnly ? 'sessionToken' : 'addressCredential') }
                ),
                h(NPopconfirm,
                    {
                        onPositiveClick: () => changeMailAddress(row.id)
                    },
                    {
                        trigger: () => h(NButton,
                            {
                                tertiary: true,
                                type: "primary",
                            },
                            { default: () => t('openMailbox') }
                        ),
                        default: () => `${t('openMailbox')}?`
                    }
                ),
                h(NButton,
                    {
                        tertiary: true,
                        type: "primary",
                        onClick: () => {
                            if (transferLoading.value) return;
                            currentAddressId.value = row.id;
                            currentAddress.value = row.name;
                            showTranferAddress.value = true;
                        }
                    },
                    { default: () => t('transferAddress') }
                ),
                h(NPopconfirm,
                    {
                        onPositiveClick: () => unbindAddress(row.id)
                    },
                    {
                        trigger: () => h(NButton,
                            {
                                tertiary: true,
                                type: "error",
                            },
                            { default: () => t('unbindAddress') }
                        ),
                        default: () => t(openSettings.value.addressPasswordLoginOnly ? 'unbindPasswordTip' : 'unbindAddressTip')
                    }
                ),
            ])
        }
    }
])

onMounted(async () => {
    await fetchData()
})

watch([page, pageSize], async () => {
    await fetchData();
})
</script>

<template>
    <div>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="credentialAddress"
            :jwt="currentAddressCredential" />
        <UiDialog
            :show="showTranferAddress"
            :title="t('transferAddress')"
            class="tw:max-w-[460px]"
            @update:show="(val: boolean) => { if (!transferLoading) showTranferAddress = val }"
        >
            <div class="tw:space-y-3">
                <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t("transferAddressTip") }}</p>
                <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                    <span class="tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('transferAddress') }}:</span>
                    <UiBadge variant="outline" class="tw:max-w-full tw:whitespace-normal tw:wrap-anywhere tw:text-start tw:font-mono">{{ currentAddress }}</UiBadge>
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="transferEmailInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('targetUserEmail') }}</label>
                    <UiInput v-model="targetUserEmail" :input-id="transferEmailInputId" :placeholder="t('targetUserEmail')" />
                </div>
            </div>
            <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
                <UiButton
                    variant="outline"
                    size="sm"
                    class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center"
                    :disabled="transferLoading"
                    @click="showTranferAddress = false"
                >{{ accountT('cancel') }}</UiButton>
                <UiButton variant="destructive" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || transferLoading" @click="transferAddress">
                    {{ t('transferAddress') }}
                </UiButton>
            </div>
        </UiDialog>
        <n-tabs type="segment">
            <n-tab-pane name="address" :tab="t('address')">
                <div class="tw:mt-2.5 tw:space-y-3">
                    <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
                        <UiInput
                            v-model="addressQuery"
                            data-testid="user-address-search"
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
                    </div>
                    <div class="address-table-scroll tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-3 tw:shadow-xs">
                        <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count"
                            :page-sizes="[20, 50, 100]" show-size-picker>
                            <template #prefix="{ itemCount }">
                                {{ t('itemCount') }}: {{ itemCount }}
                            </template>
                        </n-pagination>
                        <n-data-table :columns="columns" :data="data" :bordered="false" embedded />
                    </div>
                </div>
            </n-tab-pane>
            <n-tab-pane name="create_or_bind" :tab="t('create_or_bind')">
                <Login />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>

<style scoped>
.n-data-table {
    min-width: 640px;
}

.address-table-scroll {
    max-width: 100%;
    overflow-x: auto;
}

.n-pagination {
    margin-top: 10px;
    margin-bottom: 10px;
}
</style>
