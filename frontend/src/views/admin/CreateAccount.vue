<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { Plus, Sparkles } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, resolveExpiryPayload } from '../../utils'
import {
    DEFAULT_ADDRESS_REGEX, DEFAULT_RANDOM_NAME_LENGTH, MAX_ADMIN_NAME_LENGTH,
    generateRandomAddressName, isValidAdminAddressName,
} from '../../utils/admin-address-name'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import BatchCreate from './BatchCreate.vue'
import UiButton from '@/components/ui/UiButton.vue'

interface CreateAddressResponse {
    jwt: string
    password?: string
    address?: string
}

const {
    loading, openSettings,
} = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.CreateAccount')

const enablePrefix = ref(true)
const customPrefix = ref('')
const nameMode = ref('manual')
const randomNameLength = ref(DEFAULT_RANDOM_NAME_LENGTH)
const generatedName = ref('')
const subdomainMode = ref("normal")
const customSubdomain = ref("")
const emailName = ref("")
const emailDomain = ref("")
const expiryMode = ref("never")
const expiresAt = ref<number | null>(null)
const expiryOptions = computed(() => [
    { label: t('neverExpires'), value: 'never' },
    { label: t('expiry1h'), value: '1h' },
    { label: t('expiry24h'), value: '24h' },
    { label: t('expiry3d'), value: '3d' },
    { label: t('expiry7d'), value: '7d' },
    { label: t('expiry30d'), value: '30d' },
    { label: t('expiryCustom'), value: 'custom' },
])
const showReultModal = ref(false)
const result = ref("")
const addressPassword = ref("")
const createdAddress = ref("")

const busy = ref(false)
const creationMode = ref('single')
const isSingleRandom = computed(() => creationMode.value === 'single' && nameMode.value === 'random')
const usesRandomName = computed(() => creationMode.value === 'batch' || isSingleRandom.value)
const selectedName = computed(() => isSingleRandom.value ? generatedName.value : emailName.value)
const batchNamePreview = computed(() => {
    const length = randomNameLength.value
    return Number.isInteger(length) && length >= 1 && length <= MAX_ADMIN_NAME_LENGTH ? 'X'.repeat(length) : ''
})
const activeCustomPrefix = computed(() => enablePrefix.value ? customPrefix.value.trim().toLowerCase() : '')
const displayedPrefix = computed(() => enablePrefix.value
    ? activeCustomPrefix.value || openSettings.value.prefix?.trim().toLowerCase() || ''
    : '')
const combinedLengthTooLong = computed(() => usesRandomName.value
    && activeCustomPrefix.value.length + randomNameLength.value > MAX_ADMIN_NAME_LENGTH)
const invalidRandomLength = computed(() => usesRandomName.value && (
    !Number.isInteger(randomNameLength.value) || randomNameLength.value < 1 || combinedLengthTooLong.value
))

const invalidDomain = computed(() => !emailDomain.value
    || (subdomainMode.value === "custom" && !customSubdomain.value.trim()))
const invalidExpiry = computed(() => {
    if (!openSettings.value.enableAddressExpiry || expiryMode.value !== 'custom') return false
    if (typeof expiresAt.value !== 'number' || !Number.isFinite(expiresAt.value)) return true
    if (Number.isNaN(new Date(expiresAt.value).getTime())) return true
    return Math.floor(expiresAt.value / 1000) <= Math.floor(Date.now() / 1000)
})
const addressOptions = computed(() => ({
    enablePrefix: enablePrefix.value && !activeCustomPrefix.value,
    enableRandomSubdomain: subdomainMode.value === 'random',
    domain: subdomainMode.value === 'custom'
        ? `${customSubdomain.value.trim()}.${emailDomain.value}`
        : emailDomain.value,
}))
const batchOptions = computed(() => ({
    ...addressOptions.value,
    randomNameLength: randomNameLength.value,
    customPrefix: activeCustomPrefix.value,
    expiryMode: openSettings.value.enableAddressExpiry ? expiryMode.value : 'never',
    customExpiresAt: expiresAt.value,
}))

const addressRegex = computed(() => {
    try {
        if (openSettings.value.addressRegex) {
            return new RegExp(openSettings.value.addressRegex, 'g');
        }
    } catch (error) {
        console.error(error);
        message.error(`Invalid addressRegex: ${openSettings.value.addressRegex}`);
    }
    return DEFAULT_ADDRESS_REGEX;
});

const invalidPrefix = computed(() => activeCustomPrefix.value.length >= MAX_ADMIN_NAME_LENGTH
    || (addressRegex.value === DEFAULT_ADDRESS_REGEX
        && activeCustomPrefix.value.replace(addressRegex.value, '') !== activeCustomPrefix.value))
const nameForRequest = computed(() => {
    if (!activeCustomPrefix.value) return selectedName.value
    const name = selectedName.value.trim()
    return activeCustomPrefix.value + (addressRegex.value === DEFAULT_ADDRESS_REGEX ? name.toLowerCase() : name)
})
const invalidCombinedName = computed(() => creationMode.value === 'single' && !!activeCustomPrefix.value
    && !!selectedName.value.trim() && !isValidAdminAddressName(nameForRequest.value, addressRegex.value))

watch([randomNameLength, activeCustomPrefix, addressRegex], () => { generatedName.value = '' })

const generateName = () => {
    if (busy.value || invalidRandomLength.value || invalidPrefix.value) return
    generatedName.value = generateRandomAddressName(randomNameLength.value, addressRegex.value, activeCustomPrefix.value)
    if (!generatedName.value) message.error(t('randomNameUnavailable'))
}

const canUseRandomSubdomain = computed(() => {
    if (!emailDomain.value) {
        return false
    }
    return (openSettings.value.randomSubdomainDomains || []).includes(emailDomain.value)
})

watch(canUseRandomSubdomain, (enabled) => {
    if (!enabled) {
        subdomainMode.value = "normal"
    }
})

const newEmail = async () => {
    if (busy.value) return
    if (invalidPrefix.value || invalidRandomLength.value || invalidCombinedName.value) return
    if (!selectedName.value.trim() || invalidDomain.value) {
        message.error(t('fillInAllFields'))
        return
    }
    let expiryPayload: Record<string, unknown> = {}
    if (openSettings.value.enableAddressExpiry) {
        const resolved = resolveExpiryPayload(expiryMode.value, expiresAt.value)
        if (!resolved) {
            message.error(t('invalidExpiryDateTime'))
            return
        }
        expiryPayload = resolved
    }
    busy.value = true
    try {
        const res = await api.fetch<CreateAddressResponse>('/admin/new_address', {
            method: 'POST',
            body: JSON.stringify({ ...addressOptions.value, name: nameForRequest.value, ...expiryPayload }),
        })
        result.value = res["jwt"];
        addressPassword.value = res["password"] || '';
        createdAddress.value = res["address"] || '';
        message.success(t('successTip'))
        showReultModal.value = true
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        busy.value = false
    }
}

onMounted(async () => {
    emailDomain.value = openSettings.value.domains?.[0]?.value || ""
})
</script>

<template>
    <div class="tw:mx-auto tw:mt-3 tw:w-full tw:max-w-[640px] tw:text-start">
        <AddressCredentialModal v-model:show="showReultModal" :address="createdAddress" :jwt="result"
            :address-password="addressPassword" />
        <div data-testid="admin-create-account-card" class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-6 tw:shadow-xs">
            <n-form-item-row :label="t('creationMode')">
                <n-radio-group v-model:value="creationMode" name="admin-creation-mode" :disabled="busy">
                    <n-space>
                        <n-radio value="single">{{ t('singleMode') }}</n-radio>
                        <n-radio value="batch">{{ t('batchMode') }}</n-radio>
                    </n-space>
                </n-radio-group>
            </n-form-item-row>
            <n-form-item-row :label="t('enablePrefix')">
                <n-switch :disabled="busy" v-model:value="enablePrefix" :round="false"
                    :aria-label="t('enablePrefix')" />
            </n-form-item-row>
            <n-form-item-row v-if="enablePrefix" :label="t('customPrefix')"
                :validation-status="invalidPrefix ? 'error' : undefined" :feedback="t('customPrefixTip')">
                <n-input v-model:value="customPrefix" :disabled="busy" :placeholder="openSettings.prefix"
                    :input-props="{ 'aria-label': t('customPrefix') }" />
            </n-form-item-row>
            <n-form-item-row v-if="creationMode === 'single'" :label="t('nameMode')">
                <n-radio-group v-model:value="nameMode" name="admin-name-mode" :disabled="busy">
                    <n-space>
                        <n-radio value="manual">{{ t('manualName') }}</n-radio>
                        <n-radio value="random">{{ t('randomName') }}</n-radio>
                    </n-space>
                </n-radio-group>
            </n-form-item-row>
            <n-form-item-row v-if="usesRandomName" :label="t('randomNameLength')"
                :validation-status="invalidRandomLength ? 'error' : undefined"
                :feedback="combinedLengthTooLong ? t('invalidCombinedName') : undefined">
                <n-input-number v-model:value="randomNameLength" :disabled="busy" :show-button="false"
                    :input-props="{ 'aria-label': t('randomNameLength') }" style="width: 100%;" />
            </n-form-item-row>
            <n-form-item-row v-if="isSingleRandom" :show-label="false">
                <UiButton variant="outline" size="sm" :disabled="busy || invalidRandomLength || invalidPrefix" @click="generateName">
                    <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                    <span>{{ t('generateName') }}</span>
                </UiButton>
            </n-form-item-row>
            <n-form-item-row :label="t('address')" :show-label="creationMode === 'batch'"
                :validation-status="invalidCombinedName ? 'error' : undefined"
                :feedback="invalidCombinedName ? t('invalidCombinedName') : undefined">
                <n-input-group :class="{ 'batch-address-group': creationMode === 'batch' }">
                    <n-input-group-label v-if="displayedPrefix" class="address-prefix" :title="displayedPrefix">
                        {{ displayedPrefix }}
                    </n-input-group-label>
                    <n-input-group-label v-if="creationMode === 'batch'" class="batch-name-preview" :title="batchNamePreview">
                        {{ batchNamePreview }}
                    </n-input-group-label>
                    <n-input v-else-if="!isSingleRandom" v-model:value="emailName" :disabled="busy"
                        :input-props="{ 'aria-label': t('address') }" />
                    <n-input v-else :value="generatedName" :disabled="busy"
                        readonly placeholder="" :input-props="{ 'aria-label': t('address') }" />
                    <n-input-group-label>@</n-input-group-label>
                    <n-select class="address-domain" :disabled="busy" v-model:value="emailDomain"
                        :consistent-menu-width="false" :options="openSettings.domains" />
                </n-input-group>
            </n-form-item-row>
            <n-form-item-row v-if="canUseRandomSubdomain">
                <div style="width: 100%;">
                    <n-radio-group :disabled="busy" v-model:value="subdomainMode">
                        <n-space vertical>
                            <n-radio value="normal">{{ t('normalSubdomain') }}</n-radio>
                            <n-radio value="random">{{ t('enableRandomSubdomain') }}</n-radio>
                            <n-radio value="custom">{{ t('enableCustomSubdomain') }}</n-radio>
                        </n-space>
                    </n-radio-group>
                    <p v-if="subdomainMode === 'random'" class="tw:mt-2 tw:mb-0 tw:text-xs tw:text-muted-foreground">
                        {{ t('randomSubdomainTip') }}
                    </p>
                    <n-input-group v-if="subdomainMode === 'custom'" style="margin-top: 8px;">
                        <n-input :disabled="busy" v-model:value="customSubdomain" />
                        <n-input-group-label>.{{ emailDomain }}</n-input-group-label>
                    </n-input-group>
                </div>
            </n-form-item-row>
            <n-form-item-row v-if="openSettings.enableAddressExpiry" :label="t('expiresAt')">
                <div style="width: 100%;">
                    <n-select v-model:value="expiryMode" :disabled="busy" :options="expiryOptions" />
                    <n-date-picker v-if="expiryMode === 'custom'" v-model:value="expiresAt"
                        type="datetime" format="yyyy-MM-dd HH:mm:ss" clearable :disabled="busy"
                        :placeholder="t('selectExpiryDateTime')"
                        :is-date-disabled="(ts: number) => ts < new Date().setHours(0, 0, 0, 0)"
                        style="width: 100%; margin-top: 8px;" />
                </div>
            </n-form-item-row>
            <UiButton v-if="creationMode === 'single'" variant="brand" size="md" block :loading="loading"
                :disabled="busy || invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || invalidCombinedName || (isSingleRandom && !generatedName)"
                @click="newEmail">
                <Plus v-if="!loading" class="tw:h-4 tw:w-4 tw:shrink-0" />
                <span>{{ t('createEmailAddress') }}</span>
            </UiButton>
            <BatchCreate v-show="creationMode === 'batch'" :options="batchOptions" :address-regex="addressRegex"
                :disabled="invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || creationMode !== 'batch'" @busy="busy = $event" />
        </div>
    </div>
</template>

<style scoped>
.batch-address-group .address-domain {
    flex: 1;
}

.batch-address-group .address-prefix,
.batch-name-preview {
    flex-shrink: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
</style>
