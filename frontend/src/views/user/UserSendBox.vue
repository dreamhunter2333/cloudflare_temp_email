<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { useGlobalState } from '../../store'
import { getErrorMessage } from '../../utils'
import { Search, Send } from '@lucide/vue'
import SendBox from '../../components/SendBox.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSelect from '@/components/ui/UiSelect.vue'

interface BindAddressItem {
    id: number
    name: string
}

interface BindAddressResponse {
    results: BindAddressItem[]
    count: number
}

type AddressOption = {
    label: string
    value: number
    address: string
}

interface SentMailItem {
    id: string | number
    address: string
    raw: string
    created_at: string
    to_mail?: string
    subject?: string
    is_html?: boolean
    content?: string
    checked?: boolean
}

interface FetchSentMailResult {
    results: SentMailItem[]
    count: number
}

const SendMail = defineAsyncComponent(() => import('./SendMail.vue'))

const ADDRESS_PAGE_SIZE = 100

const props = defineProps({
    mode: {
        type: String,
        default: 'send_mail',
    },
})

const emit = defineEmits(['sent'])

const message = useMessage()
const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.user.UserSendBox')
const { t: mailboxT } = useScopedI18n('views.user.UserMailBox')

const selectedAddressId = ref<number | null>(null)
const addressFilter = ref<string | null>(null)
const addressOptions = ref<AddressOption[]>([])
const addressCount = ref(0)
const addressLoading = ref(false)
const sendboxKey = ref(0)

const hasMoreAddresses = computed(() => addressOptions.value.length < addressCount.value)
const addressFilterOptions = computed(() => addressOptions.value.map((address) => ({
    label: address.label,
    value: address.address,
})))

const fetchAddresses = async () => {
    if (addressLoading.value || (!hasMoreAddresses.value && addressOptions.value.length > 0)) {
        return
    }
    addressLoading.value = true
    try {
        const offset = addressOptions.value.length
        const { results, count } = await api.fetch<BindAddressResponse>(
            `/user_api/bind_address?limit=${ADDRESS_PAGE_SIZE}&offset=${offset}`
        )
        addressOptions.value.push(...results.map((address) => ({
            label: address.name,
            value: address.id,
            address: address.name,
        })))
        if (offset === 0) {
            addressCount.value = count
        }
        if (props.mode === 'send_mail' && !selectedAddressId.value && addressOptions.value.length > 0) {
            selectedAddressId.value = addressOptions.value[0].value
        }
    } catch (error) {
        message.error(getErrorMessage(error))
    } finally {
        addressLoading.value = false
    }
}

const handleAddressScroll = async (event: Event) => {
    const target = event.currentTarget as HTMLElement | null
    if (!target || target.scrollTop + target.clientHeight < target.scrollHeight - 24) {
        return
    }
    await fetchAddresses()
}

const fetchSendbox = async (limit: number, offset: number): Promise<FetchSentMailResult> => {
    return await api.fetch<FetchSentMailResult>(
        `/user_api/sendbox?limit=${limit}&offset=${offset}`
        + (addressFilter.value ? `&address=${encodeURIComponent(addressFilter.value)}` : '')
    )
}

const deleteSendboxMail = async (mailId: string | number) => {
    await api.fetch(`/user_api/sendbox/${mailId}`, { method: 'DELETE' })
}

const querySendbox = () => {
    sendboxKey.value = Date.now()
}

watch(addressFilter, querySendbox)

onMounted(fetchAddresses)
</script>

<template>
    <div class="user-send-box">
        <template v-if="mode === 'send_mail'">
            <div v-if="!selectedAddressId" class="tw:box-border tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:py-16 tw:px-4 tw:text-center tw:shadow-xs">
                <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
                    <Send class="tw:h-6 tw:w-6" />
                </span>
                <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('noAddress') }}</p>
            </div>
            <SendMail v-else :key="selectedAddressId" v-model:address-id="selectedAddressId"
                :address-options="addressOptions" :address-loading="addressLoading"
                @address-scroll="handleAddressScroll" @sent="emit('sent')" />
        </template>
        <template v-else>
            <div class="tw:box-border tw:mb-3 tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
                <div class="tw:min-w-[200px] tw:flex-1">
                    <UiSelect v-model="addressFilter" :options="addressFilterOptions" clearable wrap-options
                        :loading="addressLoading" :aria-label="mailboxT('addressQueryTip')"
                        :placeholder="mailboxT('addressQueryTip')"
                        @scroll="handleAddressScroll" />
                </div>
                <UiButton variant="brand" size="sm" @click="querySendbox">
                    <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                    <span>{{ mailboxT('query') }}</span>
                </UiButton>
            </div>
            <SendBox :key="sendboxKey" :fetch-mail-data="fetchSendbox" show-e-mail-from
                :enable-user-delete-email="openSettings.enableUserDeleteEmail"
                :delete-mail="deleteSendboxMail" />
        </template>
    </div>
</template>

<style scoped>
.user-send-box {
    padding-top: 10px;
    text-align: start;
}

.filter-spacing {
    margin-top: 10px;
}

.address-empty {
    padding: 72px 0;
}

</style>
