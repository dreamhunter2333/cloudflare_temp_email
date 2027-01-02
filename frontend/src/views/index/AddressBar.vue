<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftRight } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import TelegramAddress from './TelegramAddress.vue'
import LocalAddress from './LocalAddress.vue'
import AddressManagement from '../user/AddressManagement.vue'
import { getRouterPathWithLang } from '../../utils'
import { resolveSupportedLocale } from '../../i18n/utils'
import AddressSelect from '../../components/AddressSelect.vue'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'

const route = useRoute()
const router = useRouter()

const {
    jwt, settings, showAddressCredential,
    isTelegram, addressPassword, showUserMailboxes
} = useGlobalState()

const { locale, t } = useScopedI18n('views.index.AddressBar')

const showAddressManage = ref(false)
let isActive = true
const ready = ref(false)

const redirectIfUnauthenticated = async () => {
    if (!isActive || !ready.value) return
    if (settings.value.fetched && !settings.value.address && !isTelegram.value && !showUserMailboxes.value) {
        const targetLocale = resolveSupportedLocale(route.path.split('/')[1]) || locale.value
        await router.replace(getRouterPathWithLang('/login', targetLocale))
    }
}

watch(
    () => [settings.value.fetched, settings.value.address, isTelegram.value, showUserMailboxes.value],
    () => {
        void redirectIfUnauthenticated()
    }
)

onBeforeUnmount(() => {
    isActive = false
})

onMounted(async () => {
    try {
        await api.getSettings();
    } finally {
        ready.value = true;
        void redirectIfUnauthenticated();
    }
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
        <AddressCredentialModal v-model:show="showAddressCredential" :address="settings.address" :jwt="jwt"
            :address-password="addressPassword" />
        <UiDialog v-model:show="showAddressManage" :title="t('addressManage')" class="tw:max-w-[720px]">
            <TelegramAddress v-if="isTelegram" />
            <AddressManagement v-else-if="showUserMailboxes" />
            <LocalAddress v-else />
        </UiDialog>
    </div>
</template>
