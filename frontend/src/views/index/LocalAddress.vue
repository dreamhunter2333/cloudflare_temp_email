<script setup lang="ts">
import { ref, h, computed } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import { useScopedI18n } from '@/i18n/app'
import { NPopconfirm, NButton, NTag, type DataTableColumns } from 'naive-ui'
import { decodeAddressToken } from '../../utils/local-address-cache'
import { useGlobalState } from '../../store'
import Login from '../common/Login.vue';
import UiAlert from '@/components/ui/UiAlert.vue';

interface LocalAddressRow {
    valid: boolean
    address: string
    loginMethod?: 'passwordLogin' | 'credentialLogin'
    jwt: string
}

const { jwt, openSettings } = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.index.LocalAddress')
const { t: loginT } = useScopedI18n('views.common.Login')

const tabValue = ref('address')
const localAddressCache = useLocalStorage<string[]>("LocalAddressCache", []);
const data = computed<LocalAddressRow[]>(() => {
    if (jwt.value && !localAddressCache.value.includes(jwt.value)) {
        localAddressCache.value.push(jwt.value)
    }
    return localAddressCache.value.map((curJwt: string): LocalAddressRow => {
        const payload = decodeAddressToken(curJwt);
        if (!payload) return { valid: false, address: `invalid jwt [${curJwt}]`, jwt: curJwt };
        return {
            valid: true,
            address: payload.address,
            loginMethod: payload.type === 'address_password_login' ? 'passwordLogin' : 'credentialLogin',
            jwt: curJwt
        }
    })
})

const bindAddress = async () => {
    try {
        if (jwt.value && !localAddressCache.value.includes(jwt.value)) {
            localAddressCache.value.push(jwt.value)
        }
        tabValue.value = 'address'
        message.success(t('bindAddressSuccess'));
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const columns: DataTableColumns<LocalAddressRow> = [
    {
        title: t('address'),
        key: "address"
    },
    {
        title: t('loginMethod'),
        key: 'loginMethod',
        render: (row) => row.loginMethod
            ? h(NTag, { size: 'small', bordered: false }, () => loginT(row.loginMethod!))
            : null,
    },
    {
        title: t('actions'),
        key: 'actions',
        render(row) {
            return h('div', [
                (!openSettings.value.addressPasswordLoginOnly || row.loginMethod === 'passwordLogin') ? h(NPopconfirm,
                    {
                        onPositiveClick: () => {
                            jwt.value = row.jwt
                            location.reload()
                        }
                    },
                    {
                        trigger: () => h(NButton,
                            {
                                tertiary: true,
                                type: "primary",
                            },
                            { default: () => t('changeMailAddress') }
                        ),
                        default: () => `${t('changeMailAddress')}?`
                    }
                ) : null,
                h(NPopconfirm,
                    {
                        onPositiveClick: () => {
                            if (jwt.value === row.jwt) {
                                return;
                            }
                            localAddressCache.value = localAddressCache.value.filter(
                                (curJwt: string) => curJwt !== row.jwt
                            );
                        }
                    },
                    {
                        trigger: () => h(NButton,
                            {
                                tertiary: true,
                                disabled: jwt.value === row.jwt,
                                type: "warning",
                            },
                            { default: () => t('unbindMailAddress') }
                        ),
                        default: () => `${t('unbindMailAddress')}?`
                    }
                )
            ])
        }
    }
]
const visibleColumns = computed(() => {
    const methods = new Set(data.value.filter(row => row.valid).map(row => row.loginMethod));
    return methods.size > 1 ? columns : columns.filter(column => !('key' in column) || column.key !== 'loginMethod');
})
</script>

<template>
    <div class="tw:space-y-3">
        <UiAlert variant="warning">
            <span>{{ t('tip') }}</span>
        </UiAlert>
        <n-tabs type="segment" v-model:value="tabValue">
            <n-tab-pane name="address" :tab="t('address')">
                <div class="address-table-scroll tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden">
                    <n-data-table :columns="visibleColumns" :data="data" :bordered="false" embedded />
                </div>
            </n-tab-pane>
            <n-tab-pane name="create_or_bind" :tab="t('create_or_bind')">
                <Login :bindUserAddress="bindAddress" />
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
</style>
