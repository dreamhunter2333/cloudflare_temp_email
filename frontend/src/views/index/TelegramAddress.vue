<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useScopedI18n } from '@/i18n/app'

// @ts-ignore
import { useGlobalState } from '../../store'
// @ts-ignore
import { api } from '../../api'
// @ts-ignore
import Login from '../common/Login.vue';

const { jwt, telegramApp } = useGlobalState()
// @ts-ignore
const message = useMessage()

const { t } = useScopedI18n('views.index.TelegramAddress')
const { t: addressT } = useScopedI18n('views.user.AddressManagement')

const data = ref([]);

const fetchData = async () => {
    try {
        data.value = await api.fetch(`/telegram/get_bind_address`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData
            })
        });
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const newAddressPath = async (
    address_name: string,
    domain: string,
    cf_token: string,
    enableRandomSubdomain: boolean
) => {
    return await api.fetch("/telegram/new_address", {
        method: "POST",
        body: JSON.stringify({
            initData: telegramApp.value.initData,
            address: `${address_name}@${domain}`,
            cf_token: cf_token,
            enableRandomSubdomain,
        }),
    });
}

const bindAddress = async () => {
    try {
        await api.fetch(`/telegram/bind_address`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData,
                jwt: jwt.value
            })
        });
        message.success(t('bindAddressSuccess'));
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

const openMailbox = (row: any) => {
    jwt.value = row.jwt
    location.reload()
}

const unbindAddress = async (row: any) => {
    try {
        await api.fetch(`/telegram/unbind_address`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData,
                address: row.address
            })
        });
        message.success(t('success'));
        jwt.value = ""
        location.reload()
    } catch (error) {
        message.error((error as Error).message || "error");
    }
}

onMounted(async () => {
    if (!telegramApp.value?.initData || data.value.length > 0) {
        return
    }
    await fetchData()
})
</script>

<template>
    <div>
        <n-tabs type="segment">
            <n-tab-pane name="address" :tab="t('address')">
                <n-empty v-if="!data.length" style="margin: 24px 0;" />
                <div v-else class="address-list">
                    <div v-for="row in data" :key="row.address" class="address-item">
                        <div class="address-text">{{ row.address }}</div>
                        <n-space class="address-actions" justify="end" :wrap="true" size="small">
                            <n-button size="small" type="primary" tertiary @click="openMailbox(row)">
                                {{ addressT('openMailbox') }}
                            </n-button>
                            <n-popconfirm @positive-click="unbindAddress(row)">
                                <template #trigger>
                                    <n-button size="small" type="warning" tertiary>
                                        {{ t('unbindMailAddress') }}
                                    </n-button>
                                </template>
                                {{ t('unbindMailAddress') }}?
                            </n-popconfirm>
                        </n-space>
                    </div>
                </div>
            </n-tab-pane>
            <n-tab-pane name="bind" :tab="t('bind')">
                <Login :newAddressPath="newAddressPath" :bindUserAddress="bindAddress" :enable-expiry="false" />
            </n-tab-pane>
        </n-tabs>
    </div>
</template>

<style scoped>
.address-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
}

.address-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border: 1px solid rgba(128, 128, 128, 0.25);
    border-radius: 8px;
    width: 100%;
    box-sizing: border-box;
}

.address-text {
    font-family: monospace;
    font-size: 13px;
    overflow-wrap: anywhere;
    word-break: break-all;
    text-align: start;
}

.address-actions {
    justify-content: flex-end;
    width: 100%;
}
</style>
