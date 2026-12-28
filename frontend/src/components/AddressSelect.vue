<script setup lang="ts">
import { computed, h, onBeforeUnmount, onMounted, ref, watch, type PropType, type VNodeChild } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { NTag, useMessage, type SelectGroupOption, type SelectOption } from 'naive-ui'
import useClipboard from 'vue-clipboard3'
import { Check, Copy } from '@lucide/vue'
import UiButton from '@/components/ui/UiButton.vue'

import { useGlobalState } from '../store'
import { api } from '../api'
import { decodeAddressToken } from '../utils/local-address-cache'

type ControlSize = 'tiny' | 'small' | 'medium' | 'large'
type AddressOptionScope = 'local' | 'user' | 'tg'
type AddressLoginMethod = 'passwordLogin' | 'credentialLogin'

interface AddressOptionEntry {
    key: string
    scope: AddressOptionScope
    payload: string
    address: string
}

interface AddressSelectOption extends SelectOption {
    label: string
    value: string
    address: string
    loginMethod?: AddressLoginMethod
}

interface AddressSelectGroupOption {
    type: 'group'
    label: string
    children: AddressSelectOption[]
    [k: string]: unknown
}

type AddressOptionItem = AddressSelectOption | AddressSelectGroupOption

interface BindAddressRow {
    id: string | number
    address?: string
    name?: string
}

interface BindAddressResponse {
    results?: BindAddressRow[]
}

interface TelegramBindAddressRow {
    address?: string
    jwt?: string
}

interface BindAddressJwtResponse {
    jwt?: string
}

const isAddressGroupOption = (option: AddressOptionItem): option is AddressSelectGroupOption =>
    option.type === 'group'

const getErrorMessage = (error: unknown): string =>
    error instanceof Error && error.message ? error.message : 'error'

const props = defineProps({
    showCopy: {
        type: Boolean,
        default: true,
    },
    size: {
        type: String as PropType<ControlSize>,
        default: 'small',
    },
})

const message = useMessage()
const { toClipboard } = useClipboard()

const {
    jwt, settings, userJwt, isTelegram, openSettings, telegramApp, showUserMailboxes
} = useGlobalState()

const { t } = useScopedI18n('components.AddressSelect')
const { t: loginT } = useScopedI18n('views.common.Login')

const addressOptions = ref<AddressOptionItem[]>([])
const showLoginMethods = computed(() => new Set(
    addressOptions.value
        .flatMap(option => isAddressGroupOption(option) ? option.children : [option])
        .map(option => option.loginMethod)
        .filter((method): method is AddressLoginMethod => Boolean(method))
).size > 1)
const addressValue = ref<string | null>(null)
const addressLoading = ref(false)
const localAddressCache = useLocalStorage<string[]>("LocalAddressCache", [])
const optionValueMap = new Map<string, AddressOptionEntry>()

const formatAddressLabel = (address: string): string => {
    if (!address) return address;
    const domain = address.split('@')[1]
    const domainLabel = openSettings.value.domains.find(
        d => d.value === domain
    )?.label;
    if (!domainLabel) return address;
    return address.replace('@' + domain, `@${domainLabel}`);
}

const renderLabel = (option: SelectOption | SelectGroupOption): VNodeChild => {
    const label = typeof option.label === 'string' ? option.label : '';
    const loginMethod = typeof option.loginMethod === 'string' ? option.loginMethod : '';
    if (!showLoginMethods.value || !loginMethod) return label;
    return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', gap: '8px', maxWidth: '100%' },
    }, [
        h('span', {
            style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        }, label),
        h(NTag, {
            size: 'small', bordered: false, style: { flexShrink: 0 },
        }, () => loginT(loginMethod)),
    ]);
}

const registerOptionValue = (
    key: string,
    scope: AddressOptionScope,
    payload: string,
    address: string,
): string => {
    const cached = optionValueMap.get(key)
    if (cached) {
        cached.scope = scope
        cached.payload = payload
        cached.address = address
        return cached.key
    }
    const entry: AddressOptionEntry = { key, scope, payload, address }
    optionValueMap.set(key, entry)
    return entry.key
}

const buildLocalOptions = (excludeAddresses = new Set<string>()): AddressSelectOption[] => {
    if (typeof jwt.value === 'string' && jwt.value && !localAddressCache.value.includes(jwt.value)) {
        localAddressCache.value.push(jwt.value)
    }
    const children = localAddressCache.value
        .map((curJwt): AddressSelectOption | null => {
            const payload = decodeAddressToken(curJwt);
            const address = payload?.address;
            if (!address) return null;
            if (excludeAddresses.has(address)) return null;
            const loginMethod: AddressLoginMethod = payload.type === 'address_password_login' ? 'passwordLogin' : 'credentialLogin';
            if (openSettings.value.addressPasswordLoginOnly && loginMethod !== 'passwordLogin') return null;
            const label = formatAddressLabel(address);
            const key = `local:${curJwt}`;
            const option: AddressSelectOption = {
                label,
                value: registerOptionValue(key, 'local', curJwt, address),
                address,
                loginMethod,
            };
            if (curJwt === jwt.value) {
                addressValue.value = option.value;
            }
            return option;
        })
        .filter((option): option is AddressSelectOption => option !== null);
    return children;
}

const buildUserOptions = async (): Promise<AddressSelectOption[]> => {
    const children: AddressSelectOption[] = [];
    try {
        const { results } = await api.fetch<BindAddressResponse>(`/user_api/bind_address?limit=100&offset=0`);
        for (const row of results || []) {
            const address = row.address || row.name;
            if (!address) continue;
            const label = formatAddressLabel(address);
            const key = `user:${row.id}`;
            const option: AddressSelectOption = {
                label,
                value: registerOptionValue(key, 'user', String(row.id), address),
                address,
            };
            if (settings.value.address && address === settings.value.address) {
                addressValue.value = option.value;
            }
            children.push(option);
        }
    } catch (error) {
        message.error(getErrorMessage(error));
    }
    return children;
}

const buildTelegramOptions = async (): Promise<AddressSelectOption[]> => {
    const children: AddressSelectOption[] = [];
    try {
        const data = await api.fetch<TelegramBindAddressRow[]>(`/telegram/get_bind_address`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData
            })
        });
        for (const row of data || []) {
            if (!row?.address || !row?.jwt) continue;
            const label = formatAddressLabel(row.address);
            const key = `tg:${row.jwt}`;
            const option: AddressSelectOption = {
                label,
                value: registerOptionValue(key, 'tg', row.jwt, row.address),
                address: row.address,
            };
            if (settings.value.address && row.address === settings.value.address) {
                addressValue.value = option.value;
            }
            children.push(option);
        }
    } catch (error) {
        message.error(getErrorMessage(error));
    }
    return children;
}

const refreshAddressOptions = async () => {
    addressLoading.value = true;
    addressValue.value = null;
    try {
        if (isTelegram.value) {
            const telegramChildren = await buildTelegramOptions();
            addressOptions.value = telegramChildren;
            return;
        }
        const groups: AddressSelectGroupOption[] = [];
        if (showUserMailboxes.value) {
            const userChildren = await buildUserOptions();
            if (userChildren.length > 0) {
                groups.push({ type: 'group', label: t('linkedMailboxes'), children: userChildren });
            }
            const userAddressSet = new Set(userChildren.map((item) => item.address));
            const localChildren = buildLocalOptions(userAddressSet);
            if (localChildren.length > 0) {
                groups.push({ type: 'group', label: t('localAddresses'), children: localChildren });
            }
        } else {
            const localChildren = buildLocalOptions();
            if (localChildren.length > 0) {
                groups.push({ type: 'group', label: t('localAddresses'), children: localChildren });
            }
        }
        addressOptions.value = groups;
    } finally {
        addressLoading.value = false;
    }
}

const onAddressChange = async (value: string | null) => {
    if (!value) return;
    const selected = optionValueMap.get(value);
    if (!selected) return;
    if (selected.scope === 'local' || selected.scope === 'tg') {
        jwt.value = selected.payload;
        location.reload();
        return;
    }
    if (selected.scope === 'user') {
        try {
            const res = await api.fetch<BindAddressJwtResponse>(`/user_api/bind_address_jwt/${selected.payload}`);
            if (!res?.jwt) {
                message.error("jwt not found");
                return;
            }
            jwt.value = res.jwt;
            location.reload();
        } catch (error) {
            message.error(getErrorMessage(error));
        }
    }
}

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null

const buttonSize = computed<'xs' | 'sm' | 'md' | 'lg'>(() => {
    if (props.size === 'tiny') return 'xs'
    if (props.size === 'small') return 'sm'
    if (props.size === 'large') return 'lg'
    return 'md'
})

const copy = async () => {
    try {
        await toClipboard(settings.value.address)
        message.success(t('copied'));
        copied.value = true
        if (copiedTimer) clearTimeout(copiedTimer)
        copiedTimer = setTimeout(() => {
            copied.value = false
            copiedTimer = null
        }, 1600)
    } catch (e) {
        message.error(getErrorMessage(e));
    }
}

onMounted(async () => {
    await refreshAddressOptions();
});

onBeforeUnmount(() => {
    if (copiedTimer) {
        clearTimeout(copiedTimer);
        copiedTimer = null;
    }
});

watch([userJwt, isTelegram, showUserMailboxes, jwt, localAddressCache, () => settings.value.address, () => openSettings.value.addressPasswordLoginOnly], async () => {
    await refreshAddressOptions();
});
</script>

<template>
    <div class="address-row tw:flex tw:w-full tw:flex-wrap tw:items-center tw:justify-center tw:gap-2.5">
        <n-select v-model:value="addressValue" :options="addressOptions" :size="size" :render-label="renderLabel" filterable
            :loading="addressLoading" :placeholder="formatAddressLabel(settings.address) || t('selectMailbox')" @update:value="onAddressChange"
            class="address-select" />
        <slot name="actions" />
        <UiButton v-if="showCopy" class="address-copy tw:shrink-0 tw:whitespace-nowrap" variant="brand" :size="buttonSize" @click="copy">
            <Check v-if="copied" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <Copy v-else class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('copy') }}</span>
        </UiButton>
    </div>
</template>

<style scoped>
.address-select {
    min-width: 220px;
    max-width: 420px;
    flex: 1 1 220px;
}
</style>
