<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { ArrowLeftRight, User } from '@lucide/vue'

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
import UiButton from '@/components/ui/UiButton.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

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
                <div class="tw:h-52 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
            </UiCard>
        </div>
        <div v-else-if="settings.address"
            class="tw:box-border tw:my-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3.5 tw:py-2.5 tw:shadow-xs">
            <AddressSelect>
                <template #actions>
                    <UiButton class="address-manage tw:shrink-0 tw:whitespace-nowrap" size="sm" variant="secondary"
                        @click="showAddressManage = true">
                        <ArrowLeftRight class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('addressManage') }}</span>
                    </UiButton>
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
            <div class="tw:w-full tw:max-w-[500px]">
                <Login card>
                    <template #before>
                        <UiAlert v-if="jwt" variant="warning" closable class="tw:mb-4">
                            <span>{{ t('fetchAddressError') }}</span>
                        </UiAlert>
                    </template>
                    <template #after>
                        <template v-if="showUserSystem">
                            <UiSeparator class="tw:my-5" />
                            <UiButton variant="secondary" size="md" block @click="onUserLogin">
                                <User class="tw:h-4 tw:w-4 tw:shrink-0" />
                                <span>{{ t('userCenter') }}</span>
                            </UiButton>
                        </template>
                    </template>
                </Login>
            </div>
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
