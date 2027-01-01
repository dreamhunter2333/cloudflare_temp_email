<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { useGlobalState } from '../../store'
import { getErrorMessage } from '../../utils'
import type { MailItem } from '../../utils/email-parser'
import { Search } from '@lucide/vue'
import MailBox from '../../components/MailBox.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiSelect, { type UiSelectOption } from '@/components/ui/UiSelect.vue';

interface MailboxItem extends MailItem {
    id: string | number
    is_unread?: number
    checked?: boolean
}

interface FetchMailResult {
    results: MailboxItem[]
    count?: number
    hasMore?: boolean
}

interface BindAddressListResponse {
    results: Array<{ name: string }>
}

const message = useMessage()
const { openSettings } = useGlobalState()

const { t } = useScopedI18n('views.user.UserMailBox')

const mailBoxKey = ref<string | number>("")
const addressFilter = ref<string | null>(null);
const addressFilterOptions = ref<UiSelectOption[]>([]);
const addressLoading = ref(false);

const queryMail = () => {
    addressFilter.value = addressFilter.value ? addressFilter.value.trim() : addressFilter.value;
    mailBoxKey.value = Date.now();
}

const fetchMailData = async (limit: number, offset: number): Promise<FetchMailResult> => {
    return await api.fetch<FetchMailResult>(
        `/user_api/mails`
        + `?limit=${limit}`
        + `&offset=${offset}`
        + (addressFilter.value ? `&address=${addressFilter.value}` : '')
    );
}

const fetchAddresData = async () => {
    addressLoading.value = true;
    try {
        const { results } = await api.fetch<BindAddressListResponse>(
            `/user_api/bind_address?limit=100&offset=0`
        );
        addressFilterOptions.value = results.map((item) => {
            return {
                label: item.name,
                value: item.name
            }
        });
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    } finally {
        addressLoading.value = false;
    }
}

const deleteMail = async (curMailId: string | number) => {
    await api.fetch(`/user_api/mails/${curMailId}`, { method: 'DELETE' });
};

watch(addressFilter, async (newValue) => {
    queryMail();
});

onMounted(() => {
    fetchAddresData();
});
</script>

<template>
    <div class="tw:mt-2.5 tw:space-y-3">
        <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
            <div data-testid="user-mailbox-address-filter" class="tw:min-w-[200px] tw:flex-1">
                <UiSelect v-model="addressFilter" :options="addressFilterOptions" clearable wrap-options
                    :loading="addressLoading" :aria-label="t('addressQueryTip')" :placeholder="t('addressQueryTip')" />
            </div>
            <UiButton variant="brand" size="sm" @click="queryMail">
                <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('query') }}</span>
            </UiButton>
        </div>
        <MailBox :key="mailBoxKey" :enableUserDeleteEmail="openSettings.enableUserDeleteEmail" :fetchMailData="fetchMailData"
            :deleteMail="deleteMail" :showFilterInput="true" />
    </div>
</template>
