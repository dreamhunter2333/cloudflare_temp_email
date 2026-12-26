<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { User, ExchangeAlt } from '@vicons/fa'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import Login from '../common/Login.vue'
import TelegramAddress from './TelegramAddress.vue'
import LocalAddress from './LocalAddress.vue'
import AddressManagement from '../user/AddressManagement.vue'
import { getRouterPathWithLang } from '../../utils'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiCard from '@/components/ui/UiCard.vue'

const router = useRouter()

const {
    jwt, settings, showAddressCredential,
    isTelegram, addressPassword, showUserSystem, showUserMailboxes
} = useGlobalState()

const { locale, t } = useScopedI18n('views.index.AddressBar')

const showAddressManage = ref(false)

const onUserLogin = async () => {
    await router.push(getRouterPathWithLang("/user", locale.value))
}

onMounted(async () => {
    await api.getSettings();
});
</script>

<template>
    <div>
        <div v-if="!settings.fetched" class="tw:my-3">
            <UiCard>
                <n-skeleton style="height: 40vh" />
            </UiCard>
        </div>
        <div v-else-if="settings.address"
            class="tw:box-border tw:my-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3.5 tw:py-2.5 tw:shadow-xs">
            <AddressSelect>
                <template #actions>
                    <n-button class="address-manage tw:shrink-0 tw:whitespace-nowrap" size="small" tertiary
                        type="primary" @click="showAddressManage = true">
                        <template #icon>
                            <n-icon :component="ExchangeAlt" />
                        </template>
                        {{ t('addressManage') }}
                    </n-button>
                </template>
            </AddressSelect>
        </div>
        <div v-else-if="isTelegram">
            <TelegramAddress />
        </div>
        <div v-else-if="showUserMailboxes" class="tw:flex tw:justify-center tw:px-2 tw:py-4 tw:sm:py-6 tw:text-start">
            <UiCard class="tw:w-full tw:max-w-[900px] tw:shadow-xs">
                <AddressManagement />
            </UiCard>
        </div>
        <div v-else class="tw:flex tw:justify-center tw:px-2 tw:py-4 tw:sm:py-8 tw:text-start">
            <UiCard class="tw:w-full tw:max-w-[540px] tw:shadow-xs">
                <n-alert v-if="jwt" class="tw:mb-3 tw:text-center" type="warning" :show-icon="false"
                    :bordered="false" closable>
                    <span>{{ t('fetchAddressError') }}</span>
                </n-alert>
                <Login />
                <n-divider v-if="showUserSystem" class="tw:my-4" />
                <n-button v-if="showUserSystem" @click="onUserLogin" type="primary" block secondary strong>
                    <template #icon>
                        <n-icon :component="User" />
                    </template>
                    {{ t('userCenter') }}
                </n-button>
            </UiCard>
        </div>
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt"
            :address-password="addressPassword" />
        <n-modal v-model:show="showAddressManage" preset="card" :title="t('addressManage')"
            style="width: min(720px, calc(100vw - 24px));">
            <TelegramAddress v-if="isTelegram" />
            <AddressManagement v-else-if="showUserMailboxes" />
            <LocalAddress v-else />
        </n-modal>
    </div>
</template>
